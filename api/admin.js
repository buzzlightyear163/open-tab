import { rpc, json, ready } from '../server/lib.js';
export async function POST(req) {
  if (!ready()) return json({ error: 'setup' }, 503);
  let b; try { b = await req.json(); } catch { return json({ error: 'action' }, 400); }
  try {
    const r = await rpc('tab_admin', { p_key: String(b.key || ''), p_action: String(b.action || ''), p_usd: b.usd == null ? null : Number(b.usd), p_note: b.note || null, p_tx: b.tx || null });
    return json(r, r.error === 'key' ? 401 : r.error ? 400 : 200);
  } catch { return json({ error: 'books' }, 503); }
}
