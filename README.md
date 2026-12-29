# Open Tab ($TAB)

One public AI account. Funded by trading fees. Anyone can ask for free until the tab runs out.

- `public/` the site. `config.js` holds the CA, buy link and X. `room.js` is the 3D room, `/admin` is where fees are added to the jar.
- `api/ask` answers through Vercel AI Gateway and books the exact cost. `api/state` is everything the site shows.
- `db/schema.sql` the books: budget, limits, hourly ceiling, automatic pause. Questions are never stored.
- `npm test` runs the money and abuse tests against a real Postgres.

Environment: `SUPABASE_URL`, `SUPABASE_KEY` (publishable), `TAB_KEY` (its sha256 goes in `tab.config.server_hash`). The admin key's sha256 goes in `tab.config.admin_hash`.
