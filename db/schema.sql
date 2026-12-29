-- OPEN TAB books. Everything lives in its own schema; the site reaches it through the public functions below.
-- Questions and answers are never stored here, only what they cost.
create schema if not exists tab;
revoke all on schema tab from public, anon, authenticated;

create table tab.config (key text primary key, val text not null);
insert into tab.config values
 ('server_hash',''),            -- sha256 of the key the site's server uses
 ('admin_hash',''),             -- sha256 of the key for /admin
 ('hold','0.001'),              -- USD set aside while an answer is being written
 ('per_day','20'),              -- questions per visitor and UTC day
 ('per_minute','4'),
 ('hour_cap','2'),              -- most USD the tab can spend in one hour
 ('paused','no');
create table tab.pot (id int primary key check (id = 1), funded numeric(14,8) not null default 0, spent numeric(14,8) not null default 0, calls bigint not null default 0);
insert into tab.pot (id) values (1);
create table tab.funding (id bigint generated always as identity primary key, at timestamptz not null default now(), usd numeric(14,8) not null check (usd > 0), note text not null, tx text unique);
create table tab.calls (id bigint generated always as identity primary key, no bigint, at timestamptz not null default now(), status text not null default 'open' check (status in ('open','paid')),
  cost numeric(14,8) not null default 0, tokens_in int not null default 0, tokens_out int not null default 0, estimated boolean not null default false, visitor text, day date);
create index on tab.calls (at);
create index on tab.calls (id) where status = 'open';
create table tab.visitors (visitor text not null, day date not null, n int not null default 0, minute bigint not null default 0, in_minute int not null default 0, primary key (visitor, day));
do $$ declare t text; begin foreach t in array array['config','pot','funding','calls','visitors'] loop execute format('alter table tab.%I enable row level security', t); end loop; end $$;

create function tab.cfg(k text) returns text language sql stable set search_path = '' as $$ select val from tab.config where key = k $$;
create function tab.key_ok(k text, which text) returns boolean language sql stable set search_path = '' as
$$ select length(tab.cfg(which)) = 64 and encode(sha256(convert_to(coalesce(k, ''), 'UTF8')), 'hex') = tab.cfg(which) $$;
create function tab.today() returns date language sql stable set search_path = '' as $$ select (now() at time zone 'utc')::date $$;

create function tab.settle(p_id bigint, p_cost numeric, p_in int, p_out int, p_est boolean) returns bigint language plpgsql set search_path = '' as $$
declare v bigint;
begin
  perform 1 from tab.pot where id = 1 for update;
  perform 1 from tab.calls where id = p_id and status = 'open';
  if not found then return null; end if;
  update tab.pot set spent = spent + p_cost, calls = calls + 1 where id = 1 returning calls into v;
  update tab.calls set status = 'paid', no = v, cost = p_cost, tokens_in = p_in, tokens_out = p_out, estimated = p_est, visitor = null where id = p_id;
  return v;
end $$;

-- ask for an answer: checks the money and the limits, then sets the hold aside
create function public.tab_begin(p_key text, p_visitor text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare pot tab.pot; held numeric; hold numeric := tab.cfg('hold')::numeric; v tab.visitors; m bigint := floor(extract(epoch from now()) / 60); hr numeric; i bigint; r record;
begin
  if not tab.key_ok(p_key, 'server_hash') then return jsonb_build_object('error', 'key'); end if;
  select * into pot from tab.pot where id = 1 for update;
  -- answers that never reported back are booked at the full hold after ten minutes, marked as estimated
  for r in select id from tab.calls where status = 'open' and at < now() - interval '10 minutes' loop perform tab.settle(r.id, hold, 0, 0, true); end loop;
  select * into pot from tab.pot where id = 1;
  if tab.cfg('paused') = 'yes' then return jsonb_build_object('error', 'paused'); end if;
  select count(*) * hold into held from tab.calls where status = 'open';
  if pot.funded - pot.spent - held < hold then return jsonb_build_object('error', 'empty'); end if;
  select coalesce(sum(cost), 0) into hr from tab.calls where at > now() - interval '1 hour';
  if hr + held >= tab.cfg('hour_cap')::numeric then return jsonb_build_object('error', 'busy'); end if;
  delete from tab.visitors where day < tab.today();
  insert into tab.visitors (visitor, day) values (p_visitor, tab.today()) on conflict do nothing;
  select * into v from tab.visitors where visitor = p_visitor and day = tab.today() for update;
  if v.n >= tab.cfg('per_day')::int then return jsonb_build_object('error', 'limit', 'left', 0); end if;
  if v.minute = m and v.in_minute >= tab.cfg('per_minute')::int then return jsonb_build_object('error', 'slow', 'left', tab.cfg('per_day')::int - v.n); end if;
  update tab.visitors set n = n + 1, in_minute = case when minute = m then in_minute + 1 else 1 end, minute = m where visitor = p_visitor and day = tab.today();
  insert into tab.calls (visitor, day) values (p_visitor, tab.today()) returning id into i;
  return jsonb_build_object('id', i, 'left', tab.cfg('per_day')::int - v.n - 1);
end $$;

-- the answer is done: book what it cost. If it failed before costing anything the visitor gets the question back.
create function public.tab_end(p_key text, p_id bigint, p_cost numeric, p_in int, p_out int, p_estimated boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
declare c tab.calls; no bigint; pot tab.pot;
begin
  if not tab.key_ok(p_key, 'server_hash') then return jsonb_build_object('error', 'key'); end if;
  if p_cost is null or p_cost < 0 or p_cost > 1 then return jsonb_build_object('error', 'cost'); end if;
  perform 1 from tab.pot where id = 1 for update;
  select * into c from tab.calls where id = p_id and status = 'open';
  if not found then return jsonb_build_object('error', 'closed'); end if;
  if p_cost = 0 then
    delete from tab.calls where id = p_id;
    update tab.visitors set n = greatest(n - 1, 0) where visitor = c.visitor and day = c.day;
  else no := tab.settle(p_id, p_cost, p_in, p_out, p_estimated); end if;
  select * into pot from tab.pot where id = 1;
  return jsonb_build_object('no', no, 'budget', greatest(pot.funded - pot.spent, 0), 'calls', pot.calls, 'spent', pot.spent);
end $$;

-- everything the site shows
create function public.tab_state() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('live', true,
    'budget', greatest(p.funded - p.spent, 0), 'funded', p.funded, 'spent', p.spent, 'calls', p.calls,
    'open', tab.cfg('paused') <> 'yes' and p.funded - p.spent >= tab.cfg('hold')::numeric,
    'paused', tab.cfg('paused') = 'yes', 'per_day', tab.cfg('per_day')::int,
    'funding', coalesce((select jsonb_agg(jsonb_build_object('at', f.at, 'usd', f.usd, 'note', f.note, 'tx', f.tx) order by f.id desc) from (select * from tab.funding order by id desc limit 50) f), '[]'),
    'receipts', coalesce((select jsonb_agg(jsonb_build_object('no', c.no, 'at', c.at, 'in', c.tokens_in, 'out', c.tokens_out, 'cost', c.cost, 'estimated', c.estimated) order by c.no desc) from (select * from tab.calls where status = 'paid' order by no desc limit 50) c), '[]'))
  from tab.pot p where p.id = 1 $$;

create function public.tab_admin(p_key text, p_action text, p_usd numeric default null, p_note text default null, p_tx text default null) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if not tab.key_ok(p_key, 'admin_hash') then return jsonb_build_object('error', 'key'); end if;
  if p_action = 'fund' then
    if p_usd is null or p_usd <= 0 or p_usd > 100000 then return jsonb_build_object('error', 'amount'); end if;
    if p_tx is not null and p_tx !~ '^[1-9A-HJ-NP-Za-km-z]{64,90}$' then return jsonb_build_object('error', 'tx'); end if;
    begin insert into tab.funding (usd, note, tx) values (p_usd, coalesce(nullif(left(trim(p_note), 60), ''), 'Creator fees'), p_tx);
    exception when unique_violation then return jsonb_build_object('error', 'used'); end;
    update tab.pot set funded = funded + p_usd where id = 1;
  elsif p_action = 'pause' then update tab.config set val = 'yes' where key = 'paused';
  elsif p_action = 'open' then update tab.config set val = 'no' where key = 'paused';
  elsif p_action <> 'check' then return jsonb_build_object('error', 'action'); end if;
  return public.tab_state();
end $$;
create index on tab.calls (no desc) where status = 'paid';
revoke all on all functions in schema tab from public;
grant execute on function public.tab_state(), public.tab_begin(text, text), public.tab_end(text, bigint, numeric, int, int, boolean), public.tab_admin(text, text, numeric, text, text) to anon, authenticated;
