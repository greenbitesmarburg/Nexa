-- Reverts 0003_widget_appearance_config.sql: restores nexa_widget_bootstrap
-- to its 0001_init.sql definition, publishing only greetings, fallback,
-- prohibitedTopics and prohibitedReply from nexa_response_config. Any
-- character/assistantName/brandColor/theme/defaultLanguage/position/
-- allowRemoteVoice values saved by Character Studio stay in the config
-- jsonb column (untouched) but stop reaching the widget.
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
