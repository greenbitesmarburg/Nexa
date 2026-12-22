# Changelog

All notable changes to NEXA are recorded here, newest first.

## [0.1.0] — 2026-12-22 — Phase 1: functional foundation

Initial build. See `README.md` and `IMPLEMENTATION.md` for full scope.

### Added
- Shared core: `NexaConfig`/`KnowledgeItem`/`BehaviourRule`/`AssistantReply`
  types, 10 character definitions, SVG character renderer, dependency-free
  animation finite-state machine (13 states), CSS keyframe animations per
  character style with `prefers-reduced-motion` support.
- Local intelligence engine: keyword + fuzzy matching (`fuse.js`) over an
  admin-approved knowledge base, synonym expansion, confidence threshold
  with escalate-on-low-confidence fallback, prohibited-topic refusal,
  greeting/thanks/complaint-tone reflexes, behaviour-rule keyword triggers.
- Knowledge ingestion: manual entry, `.txt`, `.md`, `.json`, `.csv` parsers;
  upload → pending → admin review/approve → indexed pipeline.
- Embeddable widget: single-script entry (`dist/nexa-widget.js`, auto-init
  from `data-*` attributes) and React/Next.js entry (`NexaAssistant`).
  Floating launcher, expandable panel, mobile full-screen layout, light/dark
  theme, EN/DE UI strings, suggested-question chips, typing indicator.
- Admin dashboard: Overview, Character Studio, Knowledge Centre, Response
  Builder (greeting/fallback/prohibited topics), Behaviour Rules
  (keyword-trigger builder), Conversation Management (local-mode list),
  Assistant Playground (live test against the real engine), Integration
  Centre (copy-paste script/React snippets per character/tenant).
- Supabase schema (`supabase/migrations/0001_init.sql`) with `tenant_id` on
  every table and RLS enabled (open policy — flagged as demo-only, not
  production multi-tenant auth).
- Documentation: README, IMPLEMENTATION, API, CHARACTERS, CLAUDE.md,
  AGENTS.md, this CHANGELOG, `.claude/skills/digital-assistant/SKILL.md`.

### Known gaps (tracked, not hidden)
- No OCR, transcription, PDF/DOCX or website-crawl ingestion yet.
- No semantic/embedding retrieval (Mode A is keyword/fuzzy only).
- Modes B (Ollama) and C (external AI) are unimplemented — config shape
  exists, adapters don't.
- No real action registry beyond quick-action navigation links.
- RLS policies are open; need tenant JWT claims before real multi-tenant use.
- Not yet exercised in a real browser this session (build + typecheck +
  bundle syntax check only — see IMPLEMENTATION.md "Testing performed").
