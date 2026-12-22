insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-00000000000a', 'admin@acme.test'),
  ('00000000-0000-4000-8000-00000000000e', 'editor@acme.test'),
  ('00000000-0000-4000-8000-000000000001', 'viewer@acme.test'),
  ('00000000-0000-4000-8000-00000000000b', 'admin@other.test'),
  ('00000000-0000-4000-8000-00000000000c', 'customer@site.test'),
  ('00000000-0000-4000-8000-00000000000d', 'siteadmin@site.test');
insert into public.user_roles values ('00000000-0000-4000-8000-00000000000d', 'admin');
insert into nexa_tenants (tenant_id, name, ai_provider, ai_daily_limit) values ('acme', 'Acme', 'claude', 3), ('other', 'Other', null, 500);
insert into nexa_tenants (tenant_id, name, widget_enabled) values ('off', 'Switched off', false);
insert into nexa_admins (tenant_id, user_id, role)
  select split_part(split_part(email, '@', 2), '.', 1), id, split_part(email, '@', 1)
  from auth.users where email like '%@acme.test' or email like '%@other.test';
insert into nexa_knowledge_items (id, tenant_id, question, answer, source_type, source_ref, status) values
  ('k1', 'acme', 'Opening hours?', 'Nine to six', 'manual', 'SECRET-source.docx', 'approved'),
  ('k2', 'acme', 'Draft?', 'SECRET-pending', 'manual', null, 'pending'),
  ('k3', 'acme', 'Old?', 'SECRET-rejected', 'manual', null, 'rejected'),
  ('k1', 'other', 'Other?', 'SECRET-other-tenant', 'manual', null, 'approved'),
  ('k1', 'off', 'Off?', 'SECRET-off', 'manual', null, 'approved');
insert into nexa_behaviour_rules (id, tenant_id, name, trigger, animation, enabled, response_text) values
  ('r1', 'acme', 'SECRET-rule-name', '{"kind":"keyword","terms":["hi"]}', 'happy', true, 'Hello'),
  ('r2', 'acme', 'off', '{"kind":"keyword","terms":["x"]}', 'happy', false, 'SECRET-disabled-rule');
insert into nexa_actions (id, tenant_id, name, kind, requires_confirmation, config) values
  ('link', 'acme', '{"en":"Menu"}', 'link', false, '{"url":"https://acme.example/menu","note":"SECRET-note"}'),
  ('hook', 'acme', '{"en":"Call me"}', 'webhook', true, '{"url":"https://hook.test/SECRET-path"}'),
  ('internal', 'acme', '{"en":"Internal"}', 'webhook', false, '{"url":"http://internal.test/"}'),
  ('hook', 'other', '{"en":"Other hook"}', 'webhook', false, '{"url":"https://hook.test/other"}');
insert into nexa_response_config (tenant_id, config) values
  ('acme', '{"greetings":{"en":"Welcome to Acme"},"internalNote":"SECRET-config"}');
insert into nexa_conversation_messages (tenant_id, session_id, role, text) values
  ('acme', '11111111-1111-4111-8111-111111111111', 'user', 'SECRET-chat-acme'),
  ('other', '22222222-2222-4222-8222-222222222222', 'user', 'SECRET-chat-other');
