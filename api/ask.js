import { waitUntil } from '@vercel/functions';
import { rpc, json, ready, visitor, MODEL, PRICE } from '../server/lib.js';
export const config = { maxDuration: 60 };
const STYLE = {
  straight: '', five: 'Explain it so a five year old gets it, with one everyday comparison.',
  roast: 'Give a playful roast of the idea, plan or thing described, then one genuinely useful tip. Tease the thing, never the person\'s looks, body, identity or health.',
  second: 'Give a second opinion: the best case for it, the best case against it, then what you would check first.',
  name: 'Suggest six short, distinct names, one per line, then say which you would pick and why.',
  dinner: 'Suggest one dinner from the ingredients named, with short steps.' };
const SYSTEM = `You are Tab, the host of Open Tab: a small public AI that anyone can use for free. Each answer is paid from a shared pot filled with creator fees from trading of the $TAB coin. When the pot is empty you stop answering until it is refilled.
Answer the question directly and accurately in the visitor's language. Plain text only, no markdown. Usually under 120 words, unless code or steps need more. Warm, with dry wit when it fits; plain and careful when the topic is serious.
You have no live data, so say so when asked for prices, news or today's facts. Never give trading advice, predict any coin's price or promise returns, $TAB included. If asked what you are: an AI model running Open Tab's public account.`;
export async function POST(req) {
  if (!ready()) return json({ error: 'empty' }, 503);
  const site = req.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin') return json({ error: 'bad' }, 403);
  let b; try { b = await req.json(); } catch { return json({ error: 'bad' }, 400); }
  const m = Array.isArray(b?.messages) ? b.messages.slice(-7) : [];
  while (m.length && m[0]?.role !== 'user') m.shift();
  const ok = m.length && m.every((x, i) => x && x.role === (i % 2 ? 'assistant' : 'user') && typeof x.content === 'string' && x.content.trim() && x.content.length <= (i % 2 ? 4000 : 600)) && m.at(-1).role === 'user';
  if (!ok) return json({ error: 'bad' }, 400);
  let t; try { t = await rpc('tab_begin', { p_key: process.env.TAB_KEY, p_visitor: visitor(req) }); } catch { return json({ error: 'books' }, 503); }
  if (t.error) return json(t, t.error === 'limit' || t.error === 'slow' ? 429 : 503);
  const end = (cost, i, o, est) => rpc('tab_end', { p_key: process.env.TAB_KEY, p_id: t.id, p_cost: cost, p_in: i, p_out: o, p_estimated: est });
  const system = SYSTEM + (STYLE[b.style] ? `\nThis visitor ordered from the menu. ${STYLE[b.style]}` : '');
  const chars = system.length + m.reduce((n, x) => n + x.content.length, 0);
  let up;
  try {
    up = await fetch(`${process.env.GATEWAY_URL || 'https://ai-gateway.vercel.sh/v1'}/chat/completions`, { method: 'POST', signal: AbortSignal.timeout(50000),
      headers: { authorization: `Bearer ${process.env.AI_GATEWAY_API_KEY || req.headers.get('x-vercel-oidc-token') || process.env.VERCEL_OIDC_TOKEN || ''}`, 'content-type': 'application/json' },
      body: JSON.stringify({ model: MODEL, stream: true, stream_options: { include_usage: true }, max_tokens: 600, reasoning: { enabled: false }, messages: [{ role: 'system', content: system }, ...m.map(({ role, content }) => ({ role, content }))] }) });
  } catch (e) { console.error('gateway', e?.message); await end(0, 0, 0, false).catch(() => {}); return json({ error: 'model' }, 502); }
  if (!up.ok || !up.body) { console.error('gateway', up.status, (await up.text().catch(() => '')).slice(0, 300)); await end(0, 0, 0, false).catch(() => {}); return json({ error: up.status === 402 || up.status === 403 ? 'empty' : 'model' }, 502); }

  // The answer is read to its end even if the visitor leaves, so the books always get the real cost.
  const enc = new TextEncoder(), pipe = new TransformStream(), w = pipe.writable.getWriter(); let gone = false;
  const send = o => { if (!gone) w.write(enc.encode(JSON.stringify(o) + '\n')).catch(() => { gone = true; }); };
  waitUntil((async () => {
    let text = '', cost = null, usage = null, buf = '', failed = false; const dec = new TextDecoder();
    const line = l => { if (!l.startsWith('data:')) return; const d = l.slice(5).trim(); if (!d || d === '[DONE]') return;
      let j; try { j = JSON.parse(d); } catch { return; } if (j.error) { failed = true; return; }
      const c = j.choices?.[0]?.delta; if (c?.content) { text += c.content; send({ t: c.content }); }
      const g = c?.provider_metadata?.gateway?.cost; if (g != null && Number.isFinite(+g)) cost = +g;
      if (j.usage) { usage = j.usage; if (cost == null && Number.isFinite(j.usage.cost)) cost = j.usage.cost; } };
    try { for await (const c of up.body) { buf += dec.decode(c, { stream: true }); let i; while ((i = buf.indexOf('\n')) >= 0) { line(buf.slice(0, i).trimEnd()); buf = buf.slice(i + 1); } } line(buf); }
    catch (e) { failed = true; console.error('stream', e?.message); }
    const i = usage?.prompt_tokens ?? Math.ceil(chars / 4), o = usage?.completion_tokens ?? Math.ceil(text.length / 4);
    const est = cost == null; if (est) cost = text ? i * PRICE.in + o * PRICE.out : 0;
    let r = null; for (let k = 0; k < 3 && !r; k++) try { r = await end(cost, i, o, est); } catch { await new Promise(s => setTimeout(s, 400)); }
    send(text ? { done: true, cost, in: i, out: o, estimated: est, no: r?.no, budget: r?.budget, calls: r?.calls, spent: r?.spent, left: t.left, cut: failed } : { error: 'model' });
    w.close().catch(() => {});
  })());
  return new Response(pipe.readable, { headers: { 'content-type': 'application/x-ndjson; charset=utf-8', 'cache-control': 'no-store', 'x-accel-buffering': 'no' } });
}
