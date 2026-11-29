/**
 * Maria Nova Academy — Live Supabase Bridge + Server-Gated Pro/Admin Delivery (QA Audited)
 * - Public HTML contains ONLY Free Demo content.
 * - Progress checkboxes appear ONLY on unlocked lessons (5 free + 20 Pro once verified).
 * - Admin Panel HTML + live Supabase Draft/Publish controller load ONLY after /api/admin-content verifies role==='admin'.
 * - Direct Free PDF Workbook download button injected cleanly into Free Project 1.
 */
(function (global) {
  'use strict';

  const env = global.__MARIANOVA_ENV__ || {};
  const isConfigured = Boolean(
    env.configured &&
    env.SUPABASE_URL &&
    env.SUPABASE_PUBLISHABLE_KEY &&
    typeof global.supabase !== 'undefined'
  );

  let sb = null;
  if (isConfigured) {
    sb = global.supabase.createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY);
  }

  const FREE_LIDS = new Set(['m1-1', 'm2-1', 'm3-1', 'm4-1', 'm5-1']);

  const state = {
    configured: isConfigured,
    user: null,
    accessToken: null,
    role: 'guest',
    hasActiveSub: false,
    proMounted: false,
    adminMounted: false,
    progressMap: {}
  };

  function isLessonUnlocked(lid) {
    return FREE_LIDS.has(lid) || state.proMounted;
  }

  function ensureWorkbookButton() {
    const fp = document.getElementById('freeProject1');
    if (!fp || document.getElementById('mnWorkbookDlBtn')) return;
    const a = document.createElement('a');
    a.id = 'mnWorkbookDlBtn';
    a.href = '/downloads/Maria-Nova-AI-Free-Workbook.pdf';
    a.setAttribute('download', 'Maria-Nova-AI-Free-Workbook.pdf');
    a.textContent = 'دانلود جزوه PDF تمرین رایگان (۵ صفحه مصور)';
    a.style.cssText = 'display:inline-flex;align-items:center;gap:8px;margin:8px 0 12px;padding:9px 16px;border-radius:10px;background:linear-gradient(135deg,#00898A,#4F46E5);color:#fff;font-weight:700;font-size:0.88rem;text-decoration:none;box-shadow:0 4px 12px rgba(79,70,229,0.22)';
    const title = document.getElementById('fp1Title');
    if (title && title.parentNode) title.parentNode.insertBefore(a, title.nextSibling);
    else fp.prepend(a);
  }

  function syncProgressToUI() {
    document.querySelectorAll('.lesson-row[data-lid]').forEach((row) => {
      const lid = row.dataset.lid;
      const done = state.user
        ? Boolean(state.progressMap[lid])
        : global.MariaNovaLessons.localProgress(lid);
      row.classList.toggle('is-done', done);
      const checkbox = row.querySelector('.done input');
      if (checkbox) checkbox.checked = done;
    });
    global.MariaNovaLessons.refresh();
  }

  async function saveLessonProgress(lessonId, completed) {
    const userId = state.user && state.user.id;
    if (!sb || !userId || !isLessonUnlocked(lessonId)) return false;
    try {
      const { error } = await sb.from('lesson_progress').upsert(
        {
          user_id: userId,
          lesson_id: lessonId,
          completed: Boolean(completed),
          updated_at: new Date().toISOString()
        },
        { onConflict: 'user_id,lesson_id' }
      );
      if (error || !state.user || state.user.id !== userId) return false;
      state.progressMap[lessonId] = Boolean(completed);
      return true;
    } catch {
      return false;
    } finally {
      syncProgressToUI();
    }
  }

  const lockedLessonRows = new Map();

  function removeRestrictedContent() {
    document.querySelectorAll('.lesson-row[data-vault-lesson]').forEach((row) => {
      const locked = lockedLessonRows.get(row.dataset.lid);
      if (locked) row.replaceWith(locked);
    });
    lockedLessonRows.clear();
    document.getElementById('proProjectsFull')?.remove();
    document.getElementById('admin')?.remove();
    document.getElementById('mnAdminJumpBtn')?.remove();
    state.proMounted = false;
    state.adminMounted = false;
    global.MariaNovaLessons.setPro(false);
  }

  async function mountProContentIfAuthorized() {
    if (state.proMounted || !state.accessToken) return;
    if (state.role !== 'admin' && !state.hasActiveSub) return;
    const accessToken = state.accessToken;
    try {
      const res = await fetch('/api/pro-content', {
        headers: { 'Authorization': 'Bearer ' + accessToken }
      });
      if (!res.ok) return;
      const bundle = await res.json();
      if (state.accessToken !== accessToken) return;
      if (!bundle || !bundle.lessons || !state.accessToken) return;
      Object.entries(bundle.lessons).forEach(([lid, content]) => {
        if (!/^m[1-5]-[2-5]$/.test(lid) || typeof content !== 'string') return;
        const existing = document.querySelector(`.lesson-row[data-lid="${lid}"]:not([data-vault-lesson])`);
        if (!existing) return;
        const row = document.createElement('div');
        row.className = 'lesson-row';
        row.dataset.lid = lid;
        row.dataset.vaultLesson = 'true';
        row.innerHTML = content;
        lockedLessonRows.set(lid, existing);
        existing.replaceWith(row);
        global.MariaNovaLessons.mount(row);
      });
      if (bundle && bundle.proProjectsHtml && !document.getElementById('proProjectsFull')) {
        const wf = document.getElementById('workflows');
        if (wf) {
          const holder = document.createElement('div');
          holder.innerHTML = bundle.proProjectsHtml;
          const quote = wf.querySelector('.pull-quote');
          if (quote) wf.insertBefore(holder.firstElementChild, quote);
          else wf.appendChild(holder.firstElementChild);
        }
      }
      state.proMounted = true;
      global.MariaNovaLessons.setPro(true);
      syncProgressToUI();
    } catch (_) {}
  }

  function wireLiveAdminPanel() {
    const adminSec = document.getElementById('admin');
    if (!adminSec || !sb) return;
    const msgEl = document.getElementById('adminMsg') || document.createElement('div');
    const setMsg = (txt, err) => {
      msgEl.textContent = txt;
      msgEl.style.color = err ? '#B91C1C' : '#0F766E';
    };

    const draftListEl = document.getElementById('draftList');
    const escapeHtml = (value) => {
      const span = document.createElement('span');
      span.textContent = value == null ? '' : String(value);
      return span.innerHTML;
    };
    async function loadDrafts() {
      if (!draftListEl) return;
      const { data, error } = await sb
        .from('model_drafts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);
      if (error) { setMsg('خطا در خواندن پیش‌نویس‌ها: ' + error.message, true); return; }
      if (!data || !data.length) {
        draftListEl.innerHTML = '<p class="note">پیش‌نویس جدیدی در انتظار بررسی نیست.</p>';
        return;
      }
      draftListEl.innerHTML = data.map((d) => `
        <div style="border:1px solid #CBD5E1;border-radius:10px;padding:10px;margin:8px 0;background:#fff">
          <strong>${escapeHtml(d.platform)} — ${escapeHtml(d.model_name)}</strong> (${escapeHtml(d.draft_status)})
          <div style="font-size:0.86rem;margin:4px 0">${escapeHtml(d.change_summary_fa)}</div>
          ${d.draft_status === 'pending_review' ? `<button type="button" data-approve-id="${d.id}" style="background:#00898A;color:#fff;border:none;border-radius:7px;padding:6px 12px;cursor:pointer;font-weight:700">تأیید و انتشار در مدل‌ها</button>` : ''}
        </div>
      `).join('');
      draftListEl.querySelectorAll('[data-approve-id]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const id = btn.getAttribute('data-approve-id');
          const d = data.find((x) => x.id === id);
          if (!d) return;
          const pubId = (d.platform + '-' + d.model_name).toLowerCase().replace(/[^a-z0-9]+/g, '-');
          const { error: e1 } = await sb.from('published_models').upsert({
            id: pubId,
            platform: d.platform,
            model_name: d.model_name,
            summary_fa: d.change_summary_fa,
            source_url: d.source_url || null,
            status: 'active',
            published_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }, { onConflict: 'id' });
          if (e1) { setMsg('خطای انتشار: ' + e1.message, true); return; }
          await sb.from('model_drafts').update({ draft_status: 'approved', reviewed_at: new Date().toISOString() }).eq('id', id);
          setMsg('پیش‌نویس تأیید و در جدول published_models ثبت شد ✓');
          loadDrafts();
        });
      });
    }

    const saveBtn = adminSec.querySelector('#admSaveDraft, #saveDraftBtn, button[type="submit"]');
    if (saveBtn) {
      saveBtn.addEventListener('click', async (ev) => {
        ev.preventDefault();
        const plat = (adminSec.querySelector('#admPlatform, #admPlat') || {}).value || 'ChatGPT';
        const name = (adminSec.querySelector('#admName, #admModel') || {}).value || '';
        const sum = (adminSec.querySelector('#admSummary, #admNotes, textarea') || {}).value || '';
        const src = (adminSec.querySelector('#admSource, input[type="url"]') || {}).value || '';
        if (!name.trim() || !sum.trim()) { setMsg('نام مدل و خلاصه تغییر را وارد کنید.', true); return; }
        const fp = (plat + ':' + name).toLowerCase().trim();
        const { error } = await sb.from('model_drafts').upsert({
          fingerprint: fp,
          platform: plat.trim(),
          model_name: name.trim(),
          change_summary_fa: sum.trim(),
          source_url: src.trim() || null,
          detected_by: 'admin_manual',
          draft_status: 'pending_review'
        }, { onConflict: 'fingerprint' });
        if (error) { setMsg('خطا در ذخیره پیش‌نویس: ' + error.message, true); return; }
        setMsg('پیش‌نویس با موفقیت در Supabase ذخیره شد ✓');
        loadDrafts();
      });
    }

    loadDrafts();
  }

  async function mountAdminContentIfAdmin() {
    if (state.adminMounted || !state.accessToken || state.role !== 'admin') return;
    const accessToken = state.accessToken;
    try {
      const res = await fetch('/api/admin-content', {
        headers: { 'Authorization': 'Bearer ' + accessToken }
      });
      if (!res.ok) return;
      const bundle = await res.json();
      if (state.accessToken !== accessToken) return;
      if (bundle && bundle.adminHtml && !document.getElementById('admin')) {
        const mainTarget = document.getElementById('tools') || document.body;
        const wrap = document.createElement('div');
        wrap.innerHTML = bundle.adminHtml;
        mainTarget.appendChild(wrap.firstElementChild);
        state.adminMounted = true;
        wireLiveAdminPanel();
        if (!document.getElementById('mnAdminJumpBtn')) {
          const j = document.createElement('a');
          j.id = 'mnAdminJumpBtn';
          j.href = '#admin';
          j.textContent = 'پنل مدیریت';
          j.style.cssText = 'position:fixed;top:52px;left:14px;z-index:9500;background:#9333EA;color:#fff;padding:6px 13px;border-radius:999px;font-size:0.8rem;font-weight:700;text-decoration:none;box-shadow:0 4px 12px rgba(147,51,234,0.28)';
          document.body.appendChild(j);
        }
      }
    } catch (_) {}
  }

  async function refreshUserSession() {
    ensureWorkbookButton();
    if (!sb) {
      updateAccountButton();
      syncProgressToUI();
      return;
    }
    const previousUserId = state.user && state.user.id;
    const { data: { session } } = await sb.auth.getSession();
    state.user = session && session.user ? session.user : null;
    state.accessToken = session && session.access_token ? session.access_token : null;
    state.role = 'guest';
    state.hasActiveSub = false;
    state.progressMap = {};
    if (previousUserId && (!state.user || state.user.id !== previousUserId)) {
      removeRestrictedContent();
    }

    if (state.user) {
      const { data: prof } = await sb
        .from('profiles')
        .select('role, full_name')
        .eq('id', state.user.id)
        .maybeSingle();
      state.role = (prof && prof.role) ? prof.role : 'student';

      const nowIso = new Date().toISOString();
      const { data: subs } = await sb
        .from('subscriptions')
        .select('plan_code, status, current_period_end')
        .eq('user_id', state.user.id)
        .in('status', ['active', 'trialing'])
        .gte('current_period_end', nowIso)
        .limit(1);
      state.hasActiveSub = Array.isArray(subs) && subs.length > 0;

      const { data: prog } = await sb
        .from('lesson_progress')
        .select('lesson_id, completed')
        .eq('user_id', state.user.id);
      if (Array.isArray(prog)) {
        prog.forEach((row) => {
          if (row.completed) state.progressMap[row.lesson_id] = true;
        });
      }

      if (state.role !== 'admin' && !state.hasActiveSub && state.proMounted) {
        removeRestrictedContent();
      } else if (state.role !== 'admin' && state.adminMounted) {
        document.getElementById('admin')?.remove();
        document.getElementById('mnAdminJumpBtn')?.remove();
        state.adminMounted = false;
      }
      await mountProContentIfAuthorized();
      await mountAdminContentIfAdmin();
    }

    syncProgressToUI();
    updateAccountButton();
  }

  function injectAuthUI() {
    if (document.getElementById('mnAuthBarBtn')) return;
    const style = document.createElement('style');
    style.textContent = `
      #mnAuthBarBtn {
        position: fixed; top: 12px; left: 14px; z-index: 9500;
        background: linear-gradient(135deg, #4F46E5, #00898A);
        color: #fff; border: none; border-radius: 999px;
        padding: 8px 15px; font-family: inherit; font-size: 0.84rem; font-weight: 700;
        cursor: pointer; box-shadow: 0 6px 18px rgba(15,23,42,0.22);
      }
      #mnAuthModal {
        position: fixed; inset: 0; z-index: 9998; background: rgba(13,19,23,0.65);
        display: none; align-items: center; justify-content: center; padding: 16px;
      }
      #mnAuthModal.open { display: flex; }
      .mn-auth-card {
        width: 100%; max-width: 400px; background: #fff; color: #0F172A;
        border-radius: 16px; padding: 22px; box-shadow: 0 20px 50px rgba(0,0,0,0.28);
        direction: rtl; font-family: inherit;
      }
      .mn-auth-card h3 { margin: 0 0 10px; font-size: 1.15rem; }
      .mn-auth-card input {
        width: 100%; padding: 10px 12px; margin: 6px 0 10px; border: 1.5px solid #CBD5E1;
        border-radius: 9px; font-family: inherit; font-size: 0.92rem; box-sizing: border-box;
      }
      .mn-auth-actions { display: flex; gap: 8px; margin-top: 8px; }
      .mn-auth-actions button {
        flex: 1; padding: 10px; border-radius: 9px; border: none; font-weight: 700;
        cursor: pointer; font-family: inherit;
      }
      .mn-btn-primary { background: #00898A; color: #fff; }
      .mn-btn-secondary { background: #EEF2FF; color: #312E81; }
      .mn-btn-close { background: #F1F5F9; color: #334155; }
      #mnAuthMsg { margin-top: 10px; font-size: 0.85rem; color: #0F766E; min-height: 18px; }
    `;
    document.head.appendChild(style);

    const btn = document.createElement('button');
    btn.id = 'mnAuthBarBtn';
    btn.type = 'button';
    btn.textContent = isConfigured ? 'ورود / ثبت‌نام هنرجو' : 'حالت دموی رایگان';
    btn.addEventListener('click', openAuthModal);
    document.body.appendChild(btn);

    const modal = document.createElement('div');
    modal.id = 'mnAuthModal';
    modal.innerHTML = `
      <div class="mn-auth-card">
        <h3>حساب کاربری Maria Nova Academy</h3>
        <div id="mnAuthStatus" style="font-size:0.86rem;color:#475569;margin-bottom:10px"></div>
        <div id="mnAuthFormWrap">
          <label>ایمیل</label>
          <input type="email" id="mnEmail" placeholder="you@example.com" dir="ltr">
          <label>رمز عبور (حداقل ۶ کاراکتر)</label>
          <input type="password" id="mnPass" placeholder="••••••••" dir="ltr">
          <div class="mn-auth-actions">
            <button type="button" class="mn-btn-primary" id="mnSignInBtn">ورود</button>
            <button type="button" class="mn-btn-secondary" id="mnSignUpBtn">ثبت‌نام</button>
          </div>
        </div>
        <div id="mnSignedInWrap" style="display:none">
          <button type="button" class="mn-btn-secondary" id="mnSignOutBtn" style="width:100%;padding:10px;border-radius:9px;border:none;font-weight:700;cursor:pointer">خروج از حساب</button>
        </div>
        <div id="mnAuthMsg"></div>
        <div style="margin-top:10px;text-align:left">
          <button type="button" class="mn-btn-close" id="mnCloseAuth" style="padding:6px 14px;border-radius:8px;border:none;cursor:pointer">بستن</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    document.getElementById('mnCloseAuth').onclick = () => modal.classList.remove('open');
    document.getElementById('mnSignInBtn').onclick = async () => {
      if (!sb) return;
      const email = document.getElementById('mnEmail').value.trim();
      const password = document.getElementById('mnPass').value;
      const msg = document.getElementById('mnAuthMsg');
      msg.textContent = 'در حال ورود و بررسی دسترسی...';
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) { msg.style.color = '#B91C1C'; msg.textContent = error.message; return; }
      msg.style.color = '#0F766E'; msg.textContent = 'ورود انجام شد ✓';
      await refreshUserSession();
      updateModalView();
    };
    document.getElementById('mnSignUpBtn').onclick = async () => {
      if (!sb) return;
      const email = document.getElementById('mnEmail').value.trim();
      const password = document.getElementById('mnPass').value;
      const msg = document.getElementById('mnAuthMsg');
      msg.textContent = 'در حال ثبت‌نام...';
      const { error } = await sb.auth.signUp({ email, password });
      if (error) { msg.style.color = '#B91C1C'; msg.textContent = error.message; return; }
      msg.style.color = '#0F766E'; msg.textContent = 'حساب ساخته شد. در صورت نیاز ایمیل تأیید را چک کنید و وارد شوید.';
      await refreshUserSession();
      updateModalView();
    };
    document.getElementById('mnSignOutBtn').onclick = async () => {
      if (!sb) return;
      await sb.auth.signOut();
      location.reload();
    };
  }

  function updateAccountButton() {
    const btn = document.getElementById('mnAuthBarBtn');
    if (!btn) return;
    if (!isConfigured) {
      btn.textContent = 'حالت دموی رایگان';
      return;
    }
    if (state.user) {
      const tag = state.role === 'admin' ? 'مدیر' : (state.hasActiveSub ? 'اشتراک فعال ✓' : 'حساب رایگان');
      btn.textContent = `${state.user.email.split('@')[0]} (${tag})`;
    } else {
      btn.textContent = 'ورود / ثبت‌نام هنرجو';
    }
  }

  function updateModalView() {
    const statusEl = document.getElementById('mnAuthStatus');
    const formWrap = document.getElementById('mnAuthFormWrap');
    const inWrap = document.getElementById('mnSignedInWrap');
    if (!statusEl) return;
    if (!isConfigured) {
      statusEl.textContent = 'متغیرهای SUPABASE_URL و SUPABASE_PUBLISHABLE_KEY هنوز در گردو تنظیم نشده‌اند؛ اپ فعلاً در حالت دموی رایگان کار می‌کند.';
      formWrap.style.display = 'none';
      inWrap.style.display = 'none';
      return;
    }
    if (state.user) {
      const accessLabel = state.role === 'admin' ? 'مدیر (دسترسی کامل + پنل ادمین)' : (state.hasActiveSub ? 'اشتراک ویژه فعال (محتوای کامل از سرور تحویل شد)' : 'کاربر رایگان (۵ درس پایه باز؛ ۲۰ درس ویژه قفل در سرور)');
      statusEl.textContent = `ایمیل: ${state.user.email} | وضعیت: ${accessLabel}`;
      formWrap.style.display = 'none';
      inWrap.style.display = 'block';
    } else {
      statusEl.textContent = 'برای ذخیره پیشرفت درس‌ها و دریافت محتوای ویژه (در صورت داشتن اشتراک فعال) وارد شوید.';
      formWrap.style.display = 'block';
      inWrap.style.display = 'none';
    }
  }

  function openAuthModal() {
    updateModalView();
    document.getElementById('mnAuthModal').classList.add('open');
  }

  document.addEventListener('DOMContentLoaded', () => {
    injectAuthUI();
    refreshUserSession();
    if (sb) {
      sb.auth.onAuthStateChange(() => { setTimeout(refreshUserSession, 0); });
    }
  });

  global.MariaNovaBridge = {
    state,
    refreshUserSession,
    saveLessonProgress,
    openAuthModal
  };
})(window);
