// خادم التتبع: يعرض الموقع ويجمع أحداث وطلبات كل الزوار. يحتاج Node.js 24 أو أحدث، بلا مكتبات إضافية.
// Run: ADMIN_KEY=<16+ characters> node server/server.mjs
import http from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { randomBytes, createHash, timingSafeEqual } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = +process.env.PORT || 8080, HOST = process.env.HOST || '127.0.0.1', ORIGIN = process.env.ALLOW_ORIGIN || '';
const DB = process.env.DB_FILE || path.join(ROOT, 'server', 'data', 'tracking.db');
let KEY = process.env.ADMIN_KEY || '';
if (KEY && KEY.length < 16) { console.error('ADMIN_KEY must be at least 16 characters.'); process.exit(1) }
if (!KEY) { KEY = randomBytes(18).toString('base64url'); console.log('ADMIN_KEY for this run: ' + KEY) }

await mkdir(path.dirname(DB), { recursive: true });
const db = new DatabaseSync(DB);
db.exec(`PRAGMA journal_mode=WAL;
  CREATE TABLE IF NOT EXISTS events(id TEXT, s TEXT, name TEXT, at INTEGER, c TEXT, src TEXT, p TEXT, PRIMARY KEY(id, s, at));
  CREATE TABLE IF NOT EXISTS leads(ref TEXT PRIMARY KEY, at INTEGER, st TEXT, value REAL, service TEXT, area TEXT, whenx TEXT, name TEXT, phone TEXT, c TEXT, src TEXT, first TEXT, firstC TEXT, gclid TEXT);
  CREATE INDEX IF NOT EXISTS events_at ON events(at);`);
const addEvent = db.prepare('INSERT OR IGNORE INTO events VALUES(?,?,?,?,?,?,?)');
const addLead = db.prepare('INSERT OR IGNORE INTO leads VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)');
const setLead = db.prepare('UPDATE leads SET st=?, value=? WHERE ref=?');
const getEvents = db.prepare('SELECT id,s,name,at,c,src FROM events WHERE at>? ORDER BY at DESC LIMIT 50000');
const getLeads = db.prepare('SELECT ref,at,st,value,service,area,whenx AS "when",name,phone,c,src,first,firstC,gclid FROM leads WHERE at>? ORDER BY at DESC LIMIT 5000');

const NAMES = new Set(['page_view', 'scroll', 'select_problem', 'select_service', 'form_start', 'form_error', 'generate_lead', 'whatsapp_click', 'call_click']);
const txt = (v, n = 80) => typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').slice(0, n) : '';
const hash = s => createHash('sha256').update(s).digest();
const allowed = req => timingSafeEqual(hash((req.headers.authorization || '').replace(/^Bearer /, '')), hash(KEY));

// حد الطلبات لكل عنوان في الدقيقة. العناوين تبقى في الذاكرة فقط ولا تُحفظ.
const hits = new Map(); setInterval(() => hits.clear(), 60e3).unref();
const tooMany = (req, tag, max) => { const k = tag + req.socket.remoteAddress, n = (hits.get(k) || 0) + 1; hits.set(k, n); return n > max };

const body = req => new Promise((ok, no) => { let b = '', n = 0; req.setEncoding('utf8'); req.on('data', d => { n += Buffer.byteLength(d); if (n > 16384) { no(413); req.resume() } else b += d }); req.on('end', () => { try { const v = JSON.parse(b); v && typeof v === 'object' ? ok(v) : no(400) } catch { no(400) } }); req.on('error', () => no(400)) });

function collect({ event: e, lead: l }) {
  const now = Date.now(); // وقت الخادم، لأن ساعة جهاز الزائر قد تكون خاطئة
  if (e) {
    if (!NAMES.has(e.name) || !/^\w{4,12}$/.test(e.id) || !/^\w{4,12}$/.test(e.s)) return 400;
    addEvent.run(e.id, e.s, e.name, now, txt(e.c), txt(e.src), ''); return 204;
  }
  if (l) {
    if (!/^MF-\w{4,10}$/.test(l.ref) || !/^07[789]\d{7}$/.test(l.phone) || !txt(l.name).trim()) return 400;
    addLead.run(l.ref, now, 'new', 0, txt(l.service, 20), txt(l.area, 20), txt(l.when, 20), txt(l.name), l.phone, txt(l.c), txt(l.src), txt(l.first), txt(l.firstC), txt(l.gclid, 200)); return 204;
  }
  return 400;
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
async function file(url, res) {
  let p = decodeURIComponent(url.pathname); if (p.endsWith('/')) p += 'index.html';
  // الملفات العامة فقط: الجذر ومجلد الخطوط
  if (!/^\/(fonts\/)?[\w-]+\.[a-z0-9]+$/.test(p) || !TYPES[path.extname(p)]) return res.writeHead(404).end('Not found');
  try {
    let b = await readFile(path.join(ROOT, p));
    if (p === '/config.js') b = b + '\nMF_CONFIG.server = location.origin;\n';
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)], 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'SAMEORIGIN', 'Referrer-Policy': 'strict-origin-when-cross-origin' }).end(b);
  } catch { res.writeHead(404).end('Not found') }
}

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x'), json = (c, v) => res.writeHead(c, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }).end(JSON.stringify(v));
    if (!url.pathname.startsWith('/api/')) return req.method === 'GET' || req.method === 'HEAD' ? await file(url, res) : res.writeHead(405).end();
    if (ORIGIN && req.headers.origin === ORIGIN) { res.setHeader('Access-Control-Allow-Origin', ORIGIN); res.setHeader('Vary', 'Origin'); res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type'); res.setHeader('Access-Control-Allow-Credentials', 'true') }
    if (req.method === 'OPTIONS') return res.writeHead(204).end();
    if (url.pathname === '/api/collect' && req.method === 'POST') { if (tooMany(req, 'c', 120)) return res.writeHead(429).end(); return res.writeHead(collect(await body(req))).end() }
    if (tooMany(req, 'a', 60)) return res.writeHead(429).end();
    if (!allowed(req)) return json(401, { error: 'key' });
    if (url.pathname === '/api/data' && req.method === 'GET') { const from = Date.now() - 31 * 864e5; return json(200, { events: getEvents.all(from), leads: getLeads.all(from) }) }
    if (url.pathname === '/api/lead' && req.method === 'POST') {
      const l = await body(req), v = Number(l.value);
      if (!['new', 'done', 'lost'].includes(l.st) || !(v >= 0 && v < 1e6)) return json(400, { error: 'value' });
      return setLead.run(l.st, v, txt(l.ref, 14)).changes ? json(200, { ok: true }) : json(404, { error: 'ref' });
    }
    res.writeHead(404).end();
  } catch (e) { if (!res.headersSent) res.writeHead(typeof e === 'number' ? e : e instanceof URIError ? 400 : 500).end(); if (typeof e !== 'number') console.error(e.message) }
}).listen(PORT, HOST, () => console.log(`http://${HOST}:${PORT}  |  dashboard: http://${HOST}:${PORT}/dashboard.html`));
