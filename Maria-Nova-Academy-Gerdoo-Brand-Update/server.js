/**
 * Maria Nova Academy — Production Hardened Server for Gerdoo (Zero External Dependencies)
 * Supabase Project Reference: ofbuijvoovnrilheapus
 *
 * Security guarantees:
 * - Public index.html contains ONLY Free Demo content (0 Pro lessons, 0 Projects 2-4, 0 Admin HTML).
 * - ./private-vault/ and ./sql/ and server internals strictly return 404 on direct HTTP access.
 * - /env.js ONLY emits SUPABASE_URL + browser-safe Publishable key; blocks sb_secret_ and service_role JWTs.
 * - /api/pro-content & /api/admin-content verify the user's Supabase JWT + profiles.role / subscriptions server-side.
 * - Security headers applied to all responses.
 */
'use strict';

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const PORT = parseInt(process.env.PORT || '3000', 10);
const ROOT = __dirname;
const VAULT_DIR = path.join(ROOT, 'private-vault');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.pdf': 'application/pdf',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon'
};

const SEC_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
};

function isPrivilegedSecretKey(key) {
  if (!key) return false;
  if (key.startsWith('sb_secret_')) return true;
  if (key.split('.').length === 3) {
    try {
      const payload = JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString('utf8'));
      if (payload && payload.role === 'service_role') return true;
    } catch (_) {}
  }
  return false;
}

function getConfig() {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const rawKey = (process.env.SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY || '').trim();
  const key = isPrivilegedSecretKey(rawKey) ? '' : rawKey;
  const allowHttpTest = process.env.ALLOW_HTTP_SUPABASE_TEST === '1';
  const validUrl = url.startsWith('https://') || (allowHttpTest && url.startsWith('http://127.0.0.1'));
  const configured = Boolean(validUrl && key.length > 10);
  return { url, key, configured };
}

function getPublicEnvScript() {
  const { url, key, configured } = getConfig();
  return 'window.__MARIANOVA_ENV__ = ' + JSON.stringify({
    SUPABASE_URL: configured ? url : '',
    SUPABASE_PUBLISHABLE_KEY: configured ? key : '',
    configured
  }) + ';\n';
}

function supabaseGetJson(fullUrl, apiKey, bearerToken) {
  return new Promise((resolve, reject) => {
    const lib = fullUrl.startsWith('http://') ? http : https;
    const req = lib.get(fullUrl, {
      headers: {
        'apikey': apiKey,
        'Authorization': 'Bearer ' + bearerToken,
        'Accept': 'application/json'
      },
      timeout: 8000
    }, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body || 'null') });
        } catch (e) {
          resolve({ status: res.statusCode, data: null });
        }
      });
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(new Error('Supabase timeout')); });
  });
}

async function verifyUserAccess(authHeader) {
  const { url, key, configured } = getConfig();
  if (!configured) return { ok: false, status: 503, error: 'supabase_not_configured' };
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { ok: false, status: 401, error: 'missing_bearer_token' };
  }
  const token = authHeader.slice(7).trim();
  if (!token) return { ok: false, status: 401, error: 'empty_token' };

  try {
    const userRes = await supabaseGetJson(`${url}/auth/v1/user`, key, token);
    if (userRes.status !== 200 || !userRes.data || !userRes.data.id) {
      return { ok: false, status: 401, error: 'invalid_session' };
    }
    const userId = encodeURIComponent(userRes.data.id);

    const profRes = await supabaseGetJson(
      `${url}/rest/v1/profiles?id=eq.${userId}&select=role&limit=1`,
      key,
      token
    );
    const role = (profRes.status === 200 && Array.isArray(profRes.data) && profRes.data[0])
      ? profRes.data[0].role
      : 'student';

    const nowIso = encodeURIComponent(new Date().toISOString());
    const subRes = await supabaseGetJson(
      `${url}/rest/v1/subscriptions?user_id=eq.${userId}&status=in.(active,trialing)&current_period_end=gte.${nowIso}&select=id,plan_code,status,current_period_end&limit=1`,
      key,
      token
    );
    const hasActiveSub = (subRes.status === 200 && Array.isArray(subRes.data) && subRes.data.length > 0);

    return {
      ok: true,
      userId: userRes.data.id,
      email: userRes.data.email,
      role,
      hasActiveSub
    };
  } catch (err) {
    return { ok: false, status: 502, error: 'verification_failed' };
  }
}

function sendJson(res, status, obj) {
  res.writeHead(status, {
    ...SEC_HEADERS,
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(obj));
}

const server = http.createServer(async (req, res) => {
  let reqPath;
  try {
    reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
  } catch {
    return sendJson(res, 400, { error: 'invalid_path' });
  }

  if (reqPath === '/env.js') {
    res.writeHead(200, {
      ...SEC_HEADERS,
      'Content-Type': 'application/javascript; charset=utf-8',
      'Cache-Control': 'no-store'
    });
    return res.end(getPublicEnvScript());
  }

  if (reqPath === '/health') {
    return sendJson(res, 200, { ok: true, service: 'maria-nova-academy', configured: getConfig().configured });
  }

  if (reqPath === '/api/pro-content') {
    const access = await verifyUserAccess(req.headers.authorization || '');
    if (!access.ok) return sendJson(res, access.status, { error: access.error });
    if (access.role !== 'admin' && !access.hasActiveSub) {
      return sendJson(res, 403, { error: 'active_subscription_required' });
    }
    const proPath = path.join(VAULT_DIR, 'pro-bundle.json');
    return fs.readFile(proPath, 'utf8', (err, data) => {
      if (err) return sendJson(res, 500, { error: 'vault_unavailable' });
      res.writeHead(200, {
        ...SEC_HEADERS,
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store'
      });
      res.end(data);
    });
  }

  if (reqPath === '/api/admin-content') {
    const access = await verifyUserAccess(req.headers.authorization || '');
    if (!access.ok) return sendJson(res, access.status, { error: access.error });
    if (access.role !== 'admin') {
      return sendJson(res, 403, { error: 'admin_role_required' });
    }
    const admPath = path.join(VAULT_DIR, 'admin-bundle.json');
    return fs.readFile(admPath, 'utf8', (err, data) => {
      if (err) return sendJson(res, 500, { error: 'admin_vault_unavailable' });
      res.writeHead(200, {
        ...SEC_HEADERS,
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store'
      });
      res.end(data);
    });
  }

  // The public routes are independent of files shipped for operations.
  const publicFiles = {
    '/': 'index.html',
    '/index.html': 'index.html',
    '/supabase-bridge.js': 'supabase-bridge.js',
    '/assets/brand-full-light.png': 'assets/brand-full-light.png',
    '/downloads/Maria-Nova-AI-Free-Workbook.pdf': 'downloads/Maria-Nova-AI-Free-Workbook.pdf'
  };
  if (!Object.prototype.hasOwnProperty.call(publicFiles, reqPath)) {
    return sendJson(res, 404, { error: 'not_found' });
  }

  const rel = publicFiles[reqPath];
  const filePath = path.join(ROOT, rel);
  const stream = fs.createReadStream(filePath);
  stream.on('open', () => {
    res.writeHead(200, {
      ...SEC_HEADERS,
      'Content-Type': MIME[path.extname(rel)],
      'Cache-Control': 'no-cache'
    });
    stream.pipe(res);
  });
  stream.on('error', () => {
    if (res.headersSent) res.destroy();
    else sendJson(res, 500, { error: 'public_file_unavailable' });
  });
  res.on('close', () => stream.destroy());
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Maria Nova Academy listening on port ${PORT}`);
});
