-- Phase 2: real tenant isolation. Replaces the open "using (true)" policies
-- from 0001 with policies that check a tenant_id claim on the caller's JWT,
-- which the nexa-auth edge function (supabase/functions/nexa-auth) issues
-- after checking a per-tenant widget key. This closes the "any anon key can
-- read/write any tenant's rows" gap flagged as a TODO in 0001_init.sql.

create table if not exists nexa_tenants (
  tenant_id text primary key,
  name text not null,
  widget_key_hash text not null, -- sha256(widget_key), hex — see "Creating a tenant" below
  created_at timestamptz not null default now()
);
alter table nexa_tenants enable row level security;
-- No client ever reads this table directly: only the service-role edge
-- function does, so it carries no public policy (default-deny).

-- Replace the Phase 1 open policies with claim-checked ones.
drop policy if exists "tenant isolation - select" on nexa_knowledge_items;
drop policy if exists "tenant isolation - write" on nexa_knowledge_items;
drop policy if exists "tenant isolation - rules" on nexa_behaviour_rules;
drop policy if exists "tenant isolation - actions" on nexa_actions;
drop policy if exists "tenant isolation - response_config" on nexa_response_config;
drop policy if exists "tenant isolation - conversations" on nexa_conversation_messages;

-- plpgsql + exception handler rather than a one-line sql function: a missing,
-- empty or malformed request.jwt.claims setting (verified against a live
-- Postgres instance: no claim at all, '', and non-JSON text) must fail safe
-- to "no tenant" rather than raising, which would surface as a confusing
-- 500 instead of simply matching zero rows.
create or replace function nexa_current_tenant() returns text
language plpgsql stable
as $$
declare
  raw text;
begin
  raw := current_setting('request.jwt.claims', true);
  if raw is null or raw = '' then
    return null;
  end if;
  return nullif(raw::json ->> 'tenant_id', '');
exception when others then
  return null;
end;
$$;

create policy "tenant isolation" on nexa_knowledge_items for all
  using (tenant_id = nexa_current_tenant()) with check (tenant_id = nexa_current_tenant());
create policy "tenant isolation" on nexa_behaviour_rules for all
  using (tenant_id = nexa_current_tenant()) with check (tenant_id = nexa_current_tenant());
create policy "tenant isolation" on nexa_actions for all
  using (tenant_id = nexa_current_tenant()) with check (tenant_id = nexa_current_tenant());
create policy "tenant isolation" on nexa_response_config for all
  using (tenant_id = nexa_current_tenant()) with check (tenant_id = nexa_current_tenant());
create policy "tenant isolation" on nexa_conversation_messages for all
  using (tenant_id = nexa_current_tenant()) with check (tenant_id = nexa_current_tenant());

-- Creating a tenant (run once per client, with the service role key — never
-- the anon key — e.g. from Supabase SQL editor):
--
--   insert into nexa_tenants (tenant_id, name, widget_key_hash)
--   values ('acme', 'Acme Retail', encode(digest('<a long random widget key you generate>', 'sha256'), 'hex'));
--
-- Give the client the plain widget key (not the hash) to put in NexaConfig.
-- It is per-tenant and scopes the JWT the edge function issues to that one
-- tenant_id — unlike the Phase 1 anon key, a leaked widget key exposes only
-- that one tenant's data, not every tenant's.
