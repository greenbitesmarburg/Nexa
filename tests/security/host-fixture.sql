-- Stands in for a Supabase project that already runs a website: Supabase's
-- roles, auth schema and generous default grants, plus the site's own tables.
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create role authenticator login noinherit;
grant anon, authenticated, service_role to authenticator;
grant usage on schema public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;

create schema auth;
grant usage on schema auth to anon, authenticated, service_role;
create table auth.users (id uuid primary key, email text unique);
create function auth.uid() returns uuid language sql stable as
  $$ select nullif(nullif(current_setting('request.jwt.claims', true), '')::json ->> 'sub', '')::uuid $$;

create table public.site_orders (id serial primary key, item text);
alter table public.site_orders enable row level security;
create policy "members see orders" on public.site_orders for select to authenticated using (true);
create policy "members add orders" on public.site_orders for insert to authenticated with check (true);
create table public.site_posts (id serial primary key, title text);
alter table public.site_posts enable row level security;
create policy "public posts" on public.site_posts for select to anon, authenticated using (true);

-- A common pattern on real sites: the site keeps its own administrators in a
-- role table, and visitors may submit a form that only those can read.
create type public.app_role as enum ('admin', 'user');
create table public.user_roles (user_id uuid, role public.app_role);
alter table public.user_roles enable row level security;
create function public.has_role(_user_id uuid, _role public.app_role) returns boolean
  language sql stable security definer set search_path = public as
  $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;
create table public.contact_leads (id serial primary key, email text);
create table public.audit_bookings (id serial primary key, email text);
alter table public.contact_leads enable row level security;
alter table public.audit_bookings enable row level security;
create policy "admins read leads" on public.contact_leads for select to authenticated using (public.has_role(auth.uid(), 'admin'::public.app_role));
create policy "admins read bookings" on public.audit_bookings for select to authenticated using (public.has_role(auth.uid(), 'admin'::public.app_role));
create policy "anyone books" on public.audit_bookings for insert to anon, authenticated with check (true);
insert into public.contact_leads (email) values ('lead@example.test');
insert into public.audit_bookings (email) values ('booking@example.test');

insert into public.site_orders (item) values ('private order');
insert into public.site_posts (title) values ('public post');
