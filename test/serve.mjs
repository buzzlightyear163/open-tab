// The whole site locally: real pages, real server code, real SQL, stand-in AI. PORT=5180 node test/serve.mjs
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { world } from './world.mjs';
const w = await world(); w.delay = 25; const api = Object.fromEntries(await Promise.all(['ask', 'state', 'admin'].map(async n => [n, await import(`../api/${n}.js`)])));
const T = { html: 'text/html', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', woff2: 'font/woff2', png: 'image/png' };
createServer(async (q, s) => { const u = new URL(q.url, 'http://x'); const m = u.pathname.match(/^\/api\/(\w+)$/);
  if (m) { let b = ''; for await (const c of q) b += c; const r = await api[m[1]][q.method](new Request('http://x' + q.url, { method: q.method, headers: { ...q.headers, 'x-real-ip': '9.9.9.9' }, body: b || undefined })); s.writeHead(r.status, Object.fromEntries(r.headers)); for await (const c of r.body) s.write(c); return s.end(); }
  const p = u.pathname === '/' ? '/index.html' : /\.\w+$/.test(u.pathname) ? u.pathname : u.pathname + '.html'; try { const f = await readFile(new URL('../public' + p, import.meta.url)); s.setHeader('content-type', T[p.split('.').pop()] || 'text/plain'); s.end(f); } catch { s.statusCode = 404; s.end(); } }).listen(process.env.PORT || 5180);
