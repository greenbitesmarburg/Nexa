-- Character Studio (admin dashboard) only ever saved character, display
-- name, brand colour, theme and default language to the browser's own
-- localStorage, never to the database — unlike every other admin page
-- (Knowledge Centre, Behaviour Rules, Action Builder, Response Builder),
-- which all write through nexa_response_config/etc. Found via a live trial:
-- an admin picked a different character and it never reached the widget.
--
-- No new table or column: these settings are stored the same way
-- Response Builder's greetings/fallback/prohibited-topics already are, as
-- extra keys inside nexa_response_config.config (jsonb) — see
-- src/intelligence/shared.ts's ResponseConfig type. This migration only
-- widens nexa_widget_bootstrap to also publish those keys to visitors, the
-- same way it already publishes greetings/fallback/prohibitedTopics.
-- Fields are left out with jsonb_strip_nulls when not saved, so a tenant
-- that never used Character Studio keeps whatever its own widget embed
-- script/component already configures.
create or replace function public.nexa_widget_bootstrap(p_tenant text) returns jsonb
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
        'prohibitedReply', c.config -> 'prohibitedReply',
        'character', c.config -> 'character',
        'assistantName', c.config -> 'assistantName',
        'brandColor', c.config -> 'brandColor',
        'theme', c.config -> 'theme',
        'defaultLanguage', c.config -> 'defaultLanguage',
        'position', c.config -> 'position',
        'allowRemoteVoice', c.config -> 'allowRemoteVoice'))
      from public.nexa_response_config c
      where c.tenant_id = t.tenant_id), '{}'::jsonb)
  )
  from public.nexa_tenants t
  where t.tenant_id = p_tenant and t.widget_enabled;
$$;
