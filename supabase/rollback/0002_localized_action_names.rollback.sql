-- Reverts 0002_localized_action_names.sql: "name" moves back from jsonb to
-- text, taking the English label (or, failing that, whichever language
-- happens to come first) — any other language's label is lost.
alter table public.nexa_actions
  alter column name type text using coalesce(name->>'en', (select value from jsonb_each_text(name) limit 1));
