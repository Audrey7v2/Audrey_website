import { DurableObject } from 'cloudflare:workers';
import adminPage from './admin.html';
import media from './.generated/media.json';

export class ShareRegistry extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.db = ctx.storage.sql;
    this.db.exec('CREATE TABLE IF NOT EXISTS links (token TEXT PRIMARY KEY, label TEXT NOT NULL, created TEXT NOT NULL, active INTEGER NOT NULL)');
  }
  create(label) {
    const token = crypto.randomUUID().replaceAll('-', '');
    this.db.exec('INSERT INTO links VALUES (?, ?, ?, 1)', token, label, new Date().toISOString());
    return token;
  }
  list() { return this.db.exec('SELECT * FROM links ORDER BY created DESC').toArray(); }
  active(token) { return this.db.exec('SELECT active FROM links WHERE token = ?', token).toArray()[0]?.active === 1; }
  revoke(token) { this.db.exec('UPDATE links SET active = 0 WHERE token = ?', token); }
  revokeAll() { this.db.exec('UPDATE links SET active = 0'); }
}

const protectedHeaders = {
  'Cache-Control': 'private, no-store',
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex, nofollow',
  'X-Content-Type-Options': 'nosniff'
};
function reply(body, status = 200, headers = {}) {
  return new Response(body, { status, headers: { ...protectedHeaders, ...headers } });
}
async function admin(req, env, path, registry) {
  if (!env.ADMIN_PASSWORD) return reply('管理密码尚未配置', 503);
  const expected = 'Basic ' + btoa('admin:' + env.ADMIN_PASSWORD);
  const digest = s => crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  if (!crypto.subtle.timingSafeEqual(await digest(req.headers.get('Authorization') || ''), await digest(expected))) {
    return reply('请登录管理页', 401, { 'WWW-Authenticate': 'Basic realm="Portfolio"' });
  }
  if (req.method === 'GET' && path === '/admin') return reply(adminPage, 200, { 'Content-Type': 'text/html;charset=utf-8', 'X-Frame-Options': 'DENY' });
  if (path !== '/admin/links') return reply('', 404);
  if (req.method === 'GET') return reply(JSON.stringify(await registry.list()), 200, { 'Content-Type': 'application/json' });
  if (req.method !== 'POST' || req.headers.get('Origin') !== new URL(req.url).origin || req.headers.get('Content-Type') !== 'application/json') return reply('', 403);
  const input = await req.json().catch(() => null);
  if (input?.action === 'create' && typeof input.label === 'string' && input.label.trim() && input.label.length <= 100) await registry.create(input.label.trim());
  else if (input?.action === 'revoke' && /^[0-9a-f]{32}$/.test(input.token)) await registry.revoke(input.token);
  else if (input?.action === 'revokeAll') await registry.revokeAll();
  else return reply('无效操作', 400);
  return reply(null, 204);
}

async function readMedia(req, bucket, key) {
  const meta = await bucket.head(key);
  if (!meta) return reply('文件未上传', 404);
  const headers = new Headers({ 'Content-Type': meta.httpMetadata?.contentType || (key.endsWith('.mp4') ? 'video/mp4' : 'application/octet-stream'), 'Accept-Ranges': 'bytes', 'Content-Length': String(meta.size) });
  if (req.method === 'HEAD') return new Response(null, { headers });
  const range = req.headers.get('Range');
  let options;
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    const start = match?.[1] ? Number(match[1]) : Math.max(0, meta.size - Number(match?.[2]));
    const end = match?.[1] && match[2] ? Math.min(Number(match[2]), meta.size - 1) : meta.size - 1;
    if (!match || !(match[1] || match[2]) || start > end || start >= meta.size) return reply(null, 416, { 'Content-Range': 'bytes */' + meta.size });
    options = { range: { offset: start, length: end - start + 1 } };
    headers.set('Content-Range', 'bytes ' + start + '-' + end + '/' + meta.size);
    headers.set('Content-Length', String(end - start + 1));
  }
  const object = await bucket.get(key, options);
  return object ? new Response(object.body, { status: range ? 206 : 200, headers }) : reply('', 404);
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const registry = env.LINKS.getByName('portfolio');
    if (url.pathname === '/admin' || url.pathname.startsWith('/admin/')) return admin(req, env, url.pathname, registry);
    const match = /^\/s\/([0-9a-f]{32})(\/.*)?$/.exec(url.pathname);
    if (!match || !(await registry.active(match[1]))) return reply('此分享已失效', 410);
    if (!['GET', 'HEAD'].includes(req.method)) return reply('', 405);
    if (!match[2]) return reply(null, 302, { Location: url.pathname + '/' });
    let path = match[2];
    if (path.endsWith('/')) path += 'index.html';
    let key;
    try { key = decodeURIComponent(path.slice(1)); } catch { return reply('', 400); }
    if (key.split('/').some(part => !part || part.startsWith('.')) || key.includes('\\')) return reply('', 404);
    url.pathname = path;
    const result = media.includes(key) ? await readMedia(req, env.MEDIA, key)
      : await env.ASSETS.fetch(new Request(url, { method: req.method, headers: req.headers.has('Range') ? { Range: req.headers.get('Range') } : {} }));
    const headers = new Headers(result.headers);
    for (const [name, value] of Object.entries(protectedHeaders)) headers.set(name, value);
    return new Response(result.body, { status: result.status, headers });
  }
};
