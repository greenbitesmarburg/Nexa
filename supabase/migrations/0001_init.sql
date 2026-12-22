-- NEXA schema and access rules. Safe to run in a Supabase project that also
-- holds a website's own tables: it only creates nexa_* objects.
--
-- Who can do what:
--   Visitor        Uses the project's publishable key and no NEXA token. Has NO
--                  privilege on any nexa_ table. Can call two functions only:
--                  nexa_widget_bootstrap (published content) and
--                  nexa_log_message (append to a conversation).
--   Administrator  A real Supabase Auth user listed in nexa_admins for the
--                  tenant. Being signed in to the host site is not enough.
--   Edge functions Use the project's secret key (service_role).
--
-- Plain "create table", not "if not exists": if a name is already taken this
-- must stop, not attach NEXA's rules to somebody else's table.

create table public.nexa_tenants (
  tenant_id text primary key check (tenant_id ~ '^[a-z0-9][a-z0-9_-]{0,62}$'),
  name text not null,
  widget_enabled boolean not null default true, -- false takes the public widget offline
  -- External/self-hosted AI is off until a provider is set here. It is chosen
  -- on the server because every call can cost money.
  ai_provider text check (ai_provider in ('ollama', 'claude', 'openai', 'gemini')),
  ai_model text,
  ai_daily_limit integer not null default 500 check (ai_daily_limit >= 0),
  rate_salt uuid not null default gen_random_uuid(), -- so stored IP hashes can't be looked up
  created_at timestamptz not null default now()
);

create table public.nexa_admins (
  tenant_id text not null references public.nexa_tenants on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  -- viewer: read. editor: also content. admin: also actions and deleting conversations.
  role text not null check (role in ('viewer', 'editor', 'admin')),
  created_at timestamptz not null default now(),
  primary key (tenant_id, user_id)
);
create index nexa_admins_user_idx on public.nexa_admins (user_id);

-- Primary keys include tenant_id so one tenant can neither block nor detect
-- another tenant's ids.
create table public.nexa_knowledge_items (
  id text not null,
  tenant_id text not null references public.nexa_tenants on delete cascade,
  question text not null,
  answer text not null,
  keywords text[] not null default '{}',
  category text,
  source_type text not null,
  source_ref text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (tenant_id, id)
);

create table public.nexa_behaviour_rules (
  id text not null,
  tenant_id text not null references public.nexa_tenants on delete cascade,
  name text not null,
  trigger jsonb not null,
  response_text text,
  animation text not null,
  action_id text,
  enabled boolean not null default true,
  primary key (tenant_id, id)
);

create table public.nexa_actions (
  id text not null,
  tenant_id text not null references public.nexa_tenants on delete cascade,
  name text not null,
  kind text not null check (kind in ('navigate', 'link', 'form', 'webhook', 'custom')),
  requires_confirmation boolean not null default true,
  config jsonb not null default '{}',
  primary key (tenant_id, id)
);

create table public.nexa_response_config (
  tenant_id text primary key references public.nexa_tenants on delete cascade,
  config jsonb not null default '{}'
);

create table public.nexa_conversation_messages (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null references public.nexa_tenants on delete cascade,
  session_id uuid not null,
  role text not null check (role in ('user', 'assistant')),
  text text not null,
  meta jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index nexa_conversation_session_idx on public.nexa_conversation_messages (tenant_id, session_id);
create index nexa_conversation_recent_idx on public.nexa_conversation_messages (tenant_id, created_at desc);

create table public.nexa_rate_limits (
  bucket text not null,
  window_start timestamptz not null,
  hits integer not null,
  primary key (bucket, window_start)
);
create index nexa_rate_limits_window_idx on public.nexa_rate_limits (window_start);

-- ---------------------------------------------------------------------------
-- Table privileges. Many Supabase projects grant everything on new public
-- tables to anon and authenticated, so take that away first, then grant back
-- the minimum.
-- ---------------------------------------------------------------------------
revoke all on public.nexa_tenants, public.nexa_admins, public.nexa_knowledge_items,
  public.nexa_behaviour_rules, public.nexa_actions, public.nexa_response_config,
  public.nexa_conversation_messages, public.nexa_rate_limits
  from public, anon, authenticated;

grant select on public.nexa_admins to authenticated;
grant select, insert, update, delete on public.nexa_knowledge_items, public.nexa_behaviour_rules,
  public.nexa_actions, public.nexa_response_config to authenticated;
grant select, delete on public.nexa_conversation_messages to authenticated;

grant select, insert, update, delete on public.nexa_tenants, public.nexa_admins,
  public.nexa_knowledge_items, public.nexa_behaviour_rules, public.nexa_actions,
  public.nexa_response_config, public.nexa_conversation_messages, public.nexa_rate_limits
  to service_role;

-- ---------------------------------------------------------------------------
-- Row rules. Tables without a policy (nexa_tenants, nexa_rate_limits) are
-- closed to everyone but service_role.
-- ---------------------------------------------------------------------------
alter table public.nexa_tenants enable row level security;
alter table public.nexa_admins enable row level security;
alter table public.nexa_knowledge_items enable row level security;
alter table public.nexa_behaviour_rules enable row level security;
alter table public.nexa_actions enable row level security;
alter table public.nexa_response_config enable row level security;
alter table public.nexa_conversation_messages enable row level security;
alter table public.nexa_rate_limits enable row level security;

-- Memberships are added in SQL only: no policy lets anyone grant themselves one.
create policy "nexa own membership" on public.nexa_admins for select to authenticated
  using (user_id = (select auth.uid()));

-- The subqueries below read nexa_admins through the policy above, so they only
-- ever see the caller's own memberships.
create policy "nexa members read" on public.nexa_knowledge_items for select to authenticated
  using (tenant_id in (select a.tenant_id from public.nexa_admins a where a.user_id = (select auth.uid())));
create policy "nexa editors write" on public.nexa_knowledge_items for all to authenticated
  using (tenant_id in (select a.tenant_id from public.nexa_admins a where a.user_id = (select auth.uid()) and a.role in ('editor', 'admin')))
  with check (tenant_id in (select a.tenant_id from public.nexa_admins a where a.user_id = (select auth.uid()) and a.role in ('editor', 'admin')));

create policy "nexa members read" on public.nexa_behaviour_rules for select to authenticated
  using (tenant_id in (select a.tenant_id from public.nexa_admins a where a.user_id = (select auth.uid())));
create policy "nexa editors write" on public.nexa_behaviour_rules for all to authenticated
  using (tenant_id in (select a.tenant_id from public.nexa_admins a where a.user_id = (select auth.uid()) and a.role in ('editor', 'admin')))
  with check (tenant_id in (select a.tenant_id from public.nexa_admins a where a.user_id = (select auth.uid()) and a.role in ('editor', 'admin')));

create policy "nexa members read" on public.nexa_response_config for select to authenticated
  using (tenant_id in (select a.tenant_id from public.nexa_admins a where a.user_id = (select auth.uid())));
create policy "nexa editors write" on public.nexa_response_config for all to authenticated
  using (tenant_id in (select a.tenant_id from public.nexa_admins a where a.user_id = (select auth.uid()) and a.role in ('editor', 'admin')))
  with check (tenant_id in (select a.tenant_id from public.nexa_admins a where a.user_id = (select auth.uid()) and a.role in ('editor', 'admin')));

-- Actions hold webhook addresses, so only full administrators can see or change them.
create policy "nexa admins only" on public.nexa_actions for all to authenticated
  using (tenant_id in (select a.tenant_id from public.nexa_admins a where a.user_id = (select auth.uid()) and a.role = 'admin'))
  with check (tenant_id in (select a.tenant_id from public.nexa_admins a where a.user_id = (select auth.uid()) and a.role = 'admin'));

create policy "nexa members read" on public.nexa_conversation_messages for select to authenticated
  using (tenant_id in (select a.tenant_id from public.nexa_admins a where a.user_id = (select auth.uid())));
create policy "nexa admins delete" on public.nexa_conversation_messages for delete to authenticated
  using (tenant_id in (select a.tenant_id from public.nexa_admins a where a.user_id = (select auth.uid()) and a.role = 'admin'));

-- ---------------------------------------------------------------------------
-- Rate limiting: fixed windows. Returns false once a limit is reached.
-- Every request counts against the caller's IP and against the whole tenant,
-- so rotating IPs still hits a ceiling. IPs are stored only as salted hashes
-- and removed after two days.
-- ---------------------------------------------------------------------------
create function public.nexa_rate_limit(
  p_tenant text, p_scope text, p_caller text,
  p_caller_limit integer, p_tenant_limit integer,
  p_caller_window integer default 60, p_tenant_window integer default 3600
) returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  v_salt uuid;
  v_caller text;
  v_hits integer;
begin
  select t.rate_salt into v_salt from public.nexa_tenants t where t.tenant_id = p_tenant;
  if not found or p_caller_limit < 1 or p_tenant_limit < 1 then
    return false;
  end if;
  v_caller := encode(sha256(convert_to(v_salt::text || coalesce(p_caller, ''), 'UTF8')), 'hex');

  if random() < 0.01 then
    delete from public.nexa_rate_limits where window_start < now() - interval '2 days';
  end if;

  insert into public.nexa_rate_limits as r (bucket, window_start, hits)
  values (p_tenant || '|' || p_scope || '|' || v_caller,
          to_timestamp(floor(extract(epoch from now()) / p_caller_window) * p_caller_window), 1)
  on conflict (bucket, window_start) do update set hits = r.hits + 1 where r.hits < p_caller_limit
  returning r.hits into v_hits;
  if v_hits is null then return false; end if;

  v_hits := null;
  insert into public.nexa_rate_limits as r (bucket, window_start, hits)
  values (p_tenant || '|' || p_scope,
          to_timestamp(floor(extract(epoch from now()) / p_tenant_window) * p_tenant_window), 1)
  on conflict (bucket, window_start) do update set hits = r.hits + 1 where r.hits < p_tenant_limit
  returning r.hits into v_hits;
  return v_hits is not null;
end;
$$;

-- ---------------------------------------------------------------------------
-- Visitor function 1: everything the widget may see, and nothing else.
-- Fields are listed one by one so a new column is never published by accident.
-- ---------------------------------------------------------------------------
create function public.nexa_widget_bootstrap(p_tenant text) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'knowledge', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', k.id, 'question', k.question, 'answer', k.answer,
        'keywords', k.keywords, 'category', k.category))
      from public.nexa_knowledge_items k
      where k.tenant_id = t.tenant_id and k.status = 'approved'), '[]'::jsonb),
    'rules', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', r.id, 'trigger', r.trigger, 'responseText', r.response_text,
        'animation', r.animation, 'actionId', r.action_id))
      from public.nexa_behaviour_rules r
      where r.tenant_id = t.tenant_id and r.enabled), '[]'::jsonb),
    'actions', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', a.id, 'name', a.name, 'kind', a.kind,
        'requiresConfirmation', a.requires_confirmation,
        -- A link's address is public by nature; a webhook's never leaves the server.
        'config', case when a.kind in ('navigate', 'link')
          then jsonb_build_object('url', a.config -> 'url') else '{}'::jsonb end))
      from public.nexa_actions a
      where a.tenant_id = t.tenant_id), '[]'::jsonb),
    'responseConfig', coalesce((
      select jsonb_strip_nulls(jsonb_build_object(
        'greetings', c.config -> 'greetings',
        'fallback', c.config -> 'fallback',
        'prohibitedTopics', c.config -> 'prohibitedTopics',
        'prohibitedReply', c.config -> 'prohibitedReply'))
      from public.nexa_response_config c
      where c.tenant_id = t.tenant_id), '{}'::jsonb)
  )
  from public.nexa_tenants t
  where t.tenant_id = p_tenant and t.widget_enabled;
$$;

-- ---------------------------------------------------------------------------
-- Visitor function 2: append one message. Returns nothing, so it can't be used
-- to read. The session id is a random UUID made in the visitor's browser.
-- Replies are reported by the browser too, so treat the log as unverified.
-- ---------------------------------------------------------------------------
create function public.nexa_log_message(
  p_tenant text, p_session uuid, p_role text, p_text text,
  p_confidence double precision default null, p_escalate boolean default null
) returns void
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_headers json := nullif(current_setting('request.headers', true), '')::json;
  v_ip text;
begin
  if p_session is null or p_role is null or p_role not in ('user', 'assistant')
     or p_text is null or length(p_text) not between 1 and 4000 then
    raise sqlstate 'PT400' using message = 'Invalid message';
  end if;
  if not exists (select 1 from public.nexa_tenants t where t.tenant_id = p_tenant and t.widget_enabled) then
    raise sqlstate 'PT404' using message = 'Unknown assistant';
  end if;

  -- A caller can put anything at the front of x-forwarded-for; the proxy
  -- appends the real address, so only the last entry is used.
  v_ip := coalesce(v_headers ->> 'cf-connecting-ip',
                   trim(split_part(v_headers ->> 'x-forwarded-for', ',', -1)), 'unknown');
  if not public.nexa_rate_limit(p_tenant, 'log', v_ip, 60, 5000)
     or not public.nexa_rate_limit(p_tenant, 'log-session', p_session::text, 300, 50000, 86400, 86400) then
    raise sqlstate 'PT429' using message = 'Too many messages';
  end if;

  insert into public.nexa_conversation_messages (tenant_id, session_id, role, text, meta)
  values (p_tenant, p_session, p_role, p_text,
          jsonb_strip_nulls(jsonb_build_object('confidence', p_confidence, 'escalate', p_escalate)));
end;
$$;

revoke all on function public.nexa_rate_limit(text, text, text, integer, integer, integer, integer) from public, anon, authenticated;
revoke all on function public.nexa_widget_bootstrap(text) from public, anon, authenticated;
revoke all on function public.nexa_log_message(text, uuid, text, text, double precision, boolean) from public, anon, authenticated;
grant execute on function public.nexa_rate_limit(text, text, text, integer, integer, integer, integer) to service_role;
grant execute on function public.nexa_widget_bootstrap(text) to anon, authenticated, service_role;
grant execute on function public.nexa_log_message(text, uuid, text, text, double precision, boolean) to anon, authenticated, service_role;

-- Setting up a client (SQL editor):
--
--   insert into nexa_tenants (tenant_id, name) values ('acme', 'Acme Retail');
--
-- Then create the administrator under Authentication > Users, and:
--
--   insert into nexa_admins (tenant_id, user_id, role)
--   select 'acme', id, 'admin' from auth.users where email = 'owner@acme.example';
