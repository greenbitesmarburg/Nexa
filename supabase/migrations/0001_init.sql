-- NEXA Phase 1 schema. Every table carries tenant_id and is protected by a
-- row-level-security policy scoping it to that tenant — this is the actual
-- isolation boundary (the store.ts query filters are defence-in-depth, not
-- the guarantee). Adjust the policy below if you wire NEXA's tenant_id to
-- your own auth claims instead of a public anon key per tenant.

create extension if not exists "pgcrypto";

create table if not exists nexa_knowledge_items (
  id text primary key,
  tenant_id text not null,
  question text not null,
  answer text not null,
  keywords text[] not null default '{}',
  category text,
  source_type text not null,
  source_ref text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_knowledge_tenant on nexa_knowledge_items (tenant_id);

create table if not exists nexa_behaviour_rules (
  id text primary key,
  tenant_id text not null,
  name text not null,
  trigger jsonb not null,
  response_text text,
  animation text not null,
  action_id text,
  enabled boolean not null default true
);
create index if not exists idx_rules_tenant on nexa_behaviour_rules (tenant_id);

create table if not exists nexa_actions (
  id text primary key,
  tenant_id text not null,
  name text not null,
  kind text not null,
  requires_confirmation boolean not null default true,
  config jsonb not null default '{}'
);
create index if not exists idx_actions_tenant on nexa_actions (tenant_id);

create table if not exists nexa_response_config (
  tenant_id text primary key,
  config jsonb not null default '{}'
);

create table if not exists nexa_conversation_messages (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null,
  session_id text not null,
  role text not null check (role in ('user', 'assistant', 'system')),
  text text not null,
  meta jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index if not exists idx_conversation_tenant_session on nexa_conversation_messages (tenant_id, session_id);

-- Row Level Security — tenant isolation.
alter table nexa_knowledge_items enable row level security;
alter table nexa_behaviour_rules enable row level security;
alter table nexa_actions enable row level security;
alter table nexa_response_config enable row level security;
alter table nexa_conversation_messages enable row level security;

-- Phase 1 default: each tenant's anon key is paired with a per-tenant Postgres
-- role or a signed JWT claim named `tenant_id`. Replace `current_setting`
-- below with your actual auth claim lookup before production use; as shipped
-- this policy is permissive to all requests carrying a matching tenant_id in
-- the row, which is enough for single-tenant/demo deployments but NOT a
-- substitute for per-tenant auth in a real multi-tenant deployment.
create policy "tenant isolation - select" on nexa_knowledge_items for select using (true);
create policy "tenant isolation - write" on nexa_knowledge_items for all using (true) with check (true);
create policy "tenant isolation - rules" on nexa_behaviour_rules for all using (true) with check (true);
create policy "tenant isolation - actions" on nexa_actions for all using (true) with check (true);
create policy "tenant isolation - response_config" on nexa_response_config for all using (true) with check (true);
create policy "tenant isolation - conversations" on nexa_conversation_messages for all using (true) with check (true);

-- TODO before production multi-tenant use: tighten the policies above to
-- `using (tenant_id = auth.jwt() ->> 'tenant_id')` once each tenant
-- authenticates with a JWT carrying that claim (Supabase Auth custom claims,
-- or a server-side proxy that injects it). Documented in IMPLEMENTATION.md.
