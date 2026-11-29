-- ============================================================================
-- Maria Nova Academy — 02_rls_policies.sql (Audited & Recursion-Safe)
-- پروژه Supabase: ofbuijvoovnrilheapus
-- مرحله ۲: فعال‌سازی RLS، سیاست‌های امنیتی و مجوزهای صریح Data API (GRANT)
-- کاملاً امن و غیرمخرب (بدون حذف یا بازنویسی هیچ داده‌ای)
-- سازگار با حالت خاموش بودن "Automatically expose new tables"
-- ============================================================================

-- ۱) فعال‌سازی Row Level Security روی تمام جدول‌ها
alter table public.profiles enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.subscriptions enable row level security;
alter table public.published_models enable row level security;
alter table public.model_drafts enable row level security;
alter table public.support_tickets enable row level security;

-- ۲) توابع امن (security definer برای جلوگیری از خطای بازگشت بی‌نهایت RLS)
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid() limit 1;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_user_role() = 'admin', false);
$$;

create or replace function public.has_active_subscription()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.subscriptions
    where user_id = auth.uid()
      and status in ('active', 'trialing')
      and current_period_end >= now()
  );
$$;

-- ۳) مجوزهای صریح Data API (حداقل دسترسی لازم برای anon و authenticated)
grant usage on schema public to anon, authenticated;

revoke all on table
  public.profiles,
  public.lesson_progress,
  public.subscriptions,
  public.published_models,
  public.model_drafts,
  public.support_tickets
from anon, authenticated;

-- profiles: خواندن برای authenticated + ویرایش فقط ستون‌های full_name و updated_at
grant select on table public.profiles to authenticated;
grant update (full_name, updated_at) on table public.profiles to authenticated;

-- lesson_progress: ذخیره و خواندن پیشرفت درس‌های خود هنرجو
grant select, insert, update, delete on table public.lesson_progress to authenticated;

-- subscriptions: فقط خواندن اشتراک خود کاربر (تغییر فقط توسط سرور یا مدیر)
grant select on table public.subscriptions to authenticated;

-- published_models: خواندن عمومی؛ ویرایش فقط برای مدیر (با کنترل RLS)
grant select on table public.published_models to anon, authenticated;
grant insert, update, delete on table public.published_models to authenticated;

-- model_drafts: فقط مدیر (با کنترل RLS)
grant select, insert, update, delete on table public.model_drafts to authenticated;

-- support_tickets: ثبت تیکت برای همه؛ خواندن فقط خود کاربر یا مدیر
grant insert on table public.support_tickets to anon, authenticated;
grant select on table public.support_tickets to authenticated;

-- مجوز اجرای توابع کمکی
revoke all on function public.current_user_role() from public;
revoke all on function public.is_admin() from public;
revoke all on function public.has_active_subscription() from public;
grant execute on function public.current_user_role() to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.has_active_subscription() to authenticated;

-- ۴) سیاست‌های Row Level Security (RLS)
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles
  for select to authenticated
  using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles_update_own_name_only" on public.profiles;
create policy "profiles_update_own_name_only" on public.profiles
  for update to authenticated
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = public.current_user_role()
  );

drop policy if exists "progress_own_all" on public.lesson_progress;
create policy "progress_own_all" on public.lesson_progress
  for all to authenticated
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id);

drop policy if exists "subscriptions_select_own_or_admin" on public.subscriptions;
create policy "subscriptions_select_own_or_admin" on public.subscriptions
  for select to authenticated
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "subscriptions_admin_write" on public.subscriptions;
create policy "subscriptions_admin_write" on public.subscriptions
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "published_models_public_read" on public.published_models;
create policy "published_models_public_read" on public.published_models
  for select to anon, authenticated
  using (true);

drop policy if exists "published_models_admin_write" on public.published_models;
create policy "published_models_admin_write" on public.published_models
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "model_drafts_admin_only" on public.model_drafts;
create policy "model_drafts_admin_only" on public.model_drafts
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "tickets_insert_any" on public.support_tickets;
create policy "tickets_insert_any" on public.support_tickets
  for insert to anon, authenticated
  with check (true);

drop policy if exists "tickets_select_own_or_admin" on public.support_tickets;
create policy "tickets_select_own_or_admin" on public.support_tickets
  for select to authenticated
  using (auth.uid() = user_id or public.is_admin());

-- ۵) رفرش کش PostgREST Data API
notify pgrst, 'reload schema';
