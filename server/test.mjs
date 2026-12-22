// node server/test.mjs : يشغّل خادمًا مؤقتًا بقاعدة بيانات مؤقتة ويفحصه
import { spawn } from 'node:child_process'; import { mkdtemp, rm } from 'node:fs/promises'; import { tmpdir } from 'node:os'; import path from 'node:path'; import assert from 'node:assert/strict'; import { fileURLToPath } from 'node:url';
const dir = await mkdtemp(path.join(tmpdir(), 'mf-')), PORT = 8099, KEY = 'test-key-0123456789', B = 'http://127.0.0.1:' + PORT;
const p = spawn(process.execPath, [path.join(path.dirname(fileURLToPath(import.meta.url)), 'server.mjs')], { env: { ...process.env, PORT, ADMIN_KEY: KEY, DB_FILE: path.join(dir, 't.db') }, stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise(r => p.stdout.once('data', r));
const send = (path, b, h = {}) => fetch(B + path, { method: 'POST', body: typeof b === 'string' ? b : JSON.stringify(b), headers: h }).then(r => r.status), auth = { Authorization: 'Bearer ' + KEY };
const ev = { id: 'ABC123', s: 'SES123', name: 'page_view', c: 'ac-service', src: 'google' }, lead = { ref: 'MF-ABC123', name: 'Test', phone: '0790000000', service: 'ac', area: 'amman', when: 'today', src: 'google', c: 'ac-service', first: 'instagram' };
let n = 0; const is = (a, b, m) => { assert.deepEqual(a, b, m); n++ };
try {
  is(await send('/api/collect', { event: ev }), 204, 'event'); is(await send('/api/collect', { event: { ...ev, name: 'x' } }), 400, 'unknown event');
  is(await send('/api/collect', { lead }), 204, 'lead'); is(await send('/api/collect', { lead: { ...lead, name: 'Other' } }), 204, 'same ref again'); is(await send('/api/collect', { lead: { ...lead, ref: 'MF-ZZZZ', phone: '1' } }), 400, 'bad phone');
  is(await send('/api/collect', '{'), 400, 'bad json'); is(await send('/api/collect', 'x'.repeat(20000)), 413, 'too large');
  is((await fetch(B + '/api/data')).status, 401, 'no key'); is((await fetch(B + '/api/data', { headers: { Authorization: 'Bearer nope' } })).status, 401, 'bad key');
  is(await send('/api/lead', { ref: lead.ref, st: 'done', value: 40 }), 401, 'edit without key'); is(await send('/api/lead', { ref: lead.ref, st: 'done', value: 40 }, auth), 200, 'edit'); is(await send('/api/lead', { ref: lead.ref, st: 'x', value: 1 }, auth), 400, 'bad status');
  const d = await (await fetch(B + '/api/data', { headers: auth })).json(); is(d.events.length, 1, 'one event'); is(d.leads.length, 1, 'no duplicate lead'); is([d.leads[0].name, d.leads[0].st, d.leads[0].value], ['Test', 'done', 40], 'lead kept');
  for (const u of ['/server/server.mjs', '/server/data/tracking.db', '/..%2f..%2fx.html', '/.git/config', '/README.md']) is((await fetch(B + u)).status, 404, u);
  is((await (await fetch(B + '/config.js')).text()).includes('MF_CONFIG.server = location.origin'), true, 'config'); is((await fetch(B + '/')).status, 200, 'home');
  let last; for (let i = 0; i < 130; i++) last = await send('/api/collect', { event: { ...ev, id: 'E' + (1000 + i) } }); is(last, 429, 'rate limit');
  console.log(n + ' checks passed');
} finally { p.kill(); await new Promise(r => p.once('exit', r)); await rm(dir, { recursive: true, force: true }) }
