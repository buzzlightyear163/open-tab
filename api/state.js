import { rpc, json, ready } from '../server/lib.js';
export async function GET() {
  if (!ready()) return json({ live: false });
  try { return json(await rpc('tab_state'), 200, 'public, s-maxage=2, stale-while-revalidate=10'); }
  catch { return json({ live: false, error: 'books' }, 503); }
}
