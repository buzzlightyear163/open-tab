import { createHash } from 'node:crypto';
export const MODEL = process.env.TAB_MODEL || 'anthropic/claude-haiku-5.5';
export const PRICE = { in: 0.1 / 1e6, out: 0.5 / 1e6 }; // only used if a response arrives without its cost
export const ready = () => !!(process.env.SUPABASE_URL && process.env.SUPABASE_KEY);
export async function rpc(fn, body = {}) {
  const r = await fetch(`${process.env.SUPABASE_URL}/rest/v1/rpc/${fn}`, { method: 'POST',
    headers: { apikey: process.env.SUPABASE_KEY, 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(`${fn} ${r.status}`);
  return r.json();
}
export const json = (o, status = 200, cache = 'no-store') => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': cache } });
// a visitor is a one-way code that changes every day; the address itself is never stored
export const visitor = req => createHash('sha256').update(`${process.env.TAB_KEY}|${new Date().toISOString().slice(0, 10)}|${req.headers.get('x-real-ip') || 'none'}`).digest('hex').slice(0, 32);
