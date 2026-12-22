-- Removes everything 0001_init.sql created, INCLUDING all NEXA data, and
-- nothing else. No "cascade": if something else depends on these, it stops.
begin;
drop function public.nexa_log_message(text, uuid, text, text, double precision, boolean);
drop function public.nexa_widget_bootstrap(text);
drop function public.nexa_rate_limit(text, text, text, integer, integer, integer, integer);
drop table public.nexa_rate_limits, public.nexa_conversation_messages, public.nexa_response_config,
  public.nexa_actions, public.nexa_behaviour_rules, public.nexa_knowledge_items,
  public.nexa_admins, public.nexa_tenants;
commit;
