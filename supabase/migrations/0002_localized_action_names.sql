-- ActionDefinition.name moves from a single string to a per-locale map
-- (Record<Locale, string>, same shape as QuickAction.label), so an action
-- chip's label actually changes with the widget's locale instead of always
-- showing whatever the admin typed. Found during a live trial on a real
-- site: the English-only label stayed on screen when the widget was
-- switched to German.
--
-- Breaking change for any existing nexa_actions rows: "name" moves from
-- text to jsonb. Existing plain-string values are migrated in place to
-- {"en": "<old value>"} so nothing is lost, but an admin should add the
-- other languages' labels afterwards (Action Builder's name field now asks
-- for one per configured language).
alter table public.nexa_actions
  alter column name type jsonb using jsonb_build_object('en', name);
