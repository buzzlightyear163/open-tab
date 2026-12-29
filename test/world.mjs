// The real SQL in a local Postgres, plus stand-ins for Supabase's REST door and the AI gateway.
import { PGlite } from '@electric-sql/pglite'; import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { createHash } from 'node:crypto';
const sha = s => createHash('sha256').update(s).digest('hex');
export async function world() {
  const db = new PGlite(); await db.exec('create role anon; create role authenticated;'); await db.exec(await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8'));
  await db.query("update tab.config set val=$1 where key='server_hash'", [sha('srv')]); await db.query("update tab.config set val=$1 where key='admin_hash'", [sha('adm')]);
  const w = { db, mode: 'ok', seen: null };
  const body = q => new Promise(r => { let s = ''; q.on('data', c => s += c); q.on('end', () => r(JSON.parse(s || '{}'))); });
  w.http = createServer(async (q, s) => { const b = await body(q);
    if (q.url.startsWith('/rest/')) { const fn = q.url.split('/').pop(), k = Object.keys(b);
      try { const r = await db.query(`select public.${fn}(${k.map((x, i) => `${x} => $${i + 1}`)}) r`, k.map(x => b[x])); s.setHeader('content-type', 'application/json'); s.end(JSON.stringify(r.rows[0].r)); } catch (e) { s.statusCode = 400; s.end(e.message); } return; }
    w.seen = { b, auth: q.headers.authorization }; if (w.mode === '402') { s.statusCode = 402; return s.end('{}'); }
    const d = o => s.write('data: ' + JSON.stringify(o) + '\n\n'); const words = 'Imagine a drain in space so strong that even light goes down it.'.split(/(?<= )/);
    for (const x of words) { d({ id: 'gen_1', choices: [{ delta: { content: x } }] }); await new Promise(r => setTimeout(r, w.delay ?? 4)); if (w.mode === 'drop') return s.destroy(); }
    d({ choices: [{ delta: { provider_metadata: { gateway: { cost: w.cost ?? '0.0001275' } } }, finish_reason: 'stop' }] }); d({ choices: [], usage: { prompt_tokens: 260, completion_tokens: 203, cost: 0.0001275 } }); s.write('data: [DONE]\n\n'); s.end(); });
  await new Promise(r => w.http.listen(0, r)); const u = `http://127.0.0.1:${w.http.address().port}`;
  Object.assign(process.env, { SUPABASE_URL: u, SUPABASE_KEY: 'pub', TAB_KEY: 'srv', GATEWAY_URL: u + '/v1', NO_PROXY: '*' });
  return w;
}
