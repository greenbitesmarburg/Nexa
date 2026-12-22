# Changelog

All notable changes to NEXA are recorded here, newest first.

## [Unreleased] — Phase 2 continued

### Security (breaking: replaces migrations 0001 and 0002)
- Visitors no longer get a token or any table access. They can load published
  content and append to a conversation through two database functions.
- Administrators sign in with Supabase Auth and need a `nexa_admins` row
  (`viewer`, `editor` or `admin`).
- Removed `nexa-auth`, `widgetKey`, `authEndpoint`, `data-widget-key` and
  `NexaStore.logConversationTurn`. Works with current signing keys and API keys.
- Webhook actions run through the new `nexa-action` function, so their
  addresses stay on the server.
- `nexa-ai-proxy` no longer takes provider, model or endpoint from the caller,
  is off by default and has a daily limit. `nexa-website-ingest` needs a signed-in
  editor and refuses internal addresses.
- Rate limits, `javascript:` link blocking, a rollback script, and
  `npm run test:security`.
- The widget no longer contains the Supabase client: 87 KB gzipped, was 149 KB.

### Changed
- All 10 characters redrawn as original full-figure SVG on a jointed rig
  (`src/core/rig/`), with their own outfits, stance and timing. Full figure
  from 80 px, head and shoulders below. Character ids, names and the widget
  API are unchanged. Widget script grows by about 19 KB gzipped.
- The launcher is an avatar on the character's own backdrop with a brand
  colour ring, instead of a solid brand-colour disc.
- New states `searching`, `recommending`, `success`; pointer gaze; entrance
  and exit; animation pauses off screen. A completed action plays `success`
  (was `celebrating`).

### Fixed
- The floating launcher covered the send button in full-screen mobile chat.
- The state machine rejected most reactions: a complaint reply, or an order
  event while idle, silently fell back to `idle` instead of playing.
- Waving arms rotated around the wrong point and left the body.
- The admin dashboard never loaded the character animations.

### Added
- Excel (.xlsx/.xls) knowledge ingestion, auto-split per row like CSV
  (real row/column structure makes this reliable, unlike PDF/DOCX/website).
  Used `read-excel-file` after rejecting `xlsx` (SheetJS) and `exceljs` for
  unpatched security advisories affecting untrusted file parsing.
- OCR for images, admin-dashboard only (Tesseract.js, WASM, English +
  German). All assets — worker script, WASM core, trained data — bundled
  locally rather than fetched from Tesseract.js's default CDN at runtime,
  which this project's network doesn't allow. Verified live with zero
  network requests leaving the page's own origin.
- Audio/video transcription via a local Whisper model (whisper-tiny,
  multilingual, quantized, onnxruntime-web/WASM), admin-dashboard only,
  EN+DE. Needed huggingface.co (and its file-download host,
  us.aws.cdn.hf.co) added to this project's allowed network hosts; model
  files are then self-hosted the same way as OCR's. Verified live with
  real generated speech. Accuracy is a known limitation of the tiny model
  size — see IMPLEMENTATION.md.
- Knowledge ingestion: PDF and DOCX text extraction (client-side, pdfjs-dist
  + mammoth) and website page ingestion (`supabase/functions/nexa-website-ingest`,
  server-side fetch to avoid CORS). Each lands as one reviewable item per
  file/page rather than auto-split into Q&A pairs — tested against both a
  real converted document and realistic FAQ HTML, where blank-line-based
  auto-splitting produced merged or duplicated items in both cases. OCR and
  audio/video transcription remain out of scope (documented why).
- Voice input/output via the browser's own Web Speech API — a mic button
  (speech-to-text) and a mute/unmute toggle (text-to-speech on replies,
  muted by default). No paid provider; controls only show when the
  browser's API actually exists. Verified live by intercepting the real
  `speechSynthesis.speak()` call.
- `supabase/functions/nexa-ai-proxy` — a reference backend for Mode B/C
  (`aiProvider.endpoint`), grounding Ollama/Claude/OpenAI/Gemini in the
  tenant's approved knowledge so the model can't invent answers. Provider
  keys stay server-side as Supabase secrets. Each provider's response-field
  extraction was verified against realistic fixture JSON; the function
  itself wasn't run against real provider APIs (cost) or a live Deno
  runtime (none available in this environment) — deploy and smoke-test
  before production use. `IntelligenceRouter` now sends `tenantId` so this
  adapter knows whose knowledge base to read.
- Local lexical-semantic retrieval layer in `LocalIntelligenceEngine`,
  blended with the existing Fuse fuzzy matching — closes the paraphrase gap
  (0.34 → 0.85 confidence on the test case from last session) without a
  model download.
- `NexaStore.listConversationTurns()` — reads back logged conversation
  turns (Supabase or localStorage). Backs real conversation analytics on
  the admin Overview page (conversation count, escalation rate,
  most-asked questions) and a rebuilt Conversation Management page
  (per-session turn/escalation counts, unanswered-question list).

### Fixed
- Conversation Management's "unanswered customer questions" list picked
  the wrong question in a multi-turn session — it indexed into the
  original turns array using an index from an already-filtered array.
  Found and fixed while verifying the new analytics live, not by
  inspection.

## [0.2.0] — 2026-12-22 — Phase 2 slice + Phase 1 hardening

### Added
- Tenant auth: `nexa-auth` edge function + `nexa_tenants` table, exchanging
  a per-tenant widget key for a short-lived JWT; RLS policies now check its
  `tenant_id` claim instead of being open to any anon key (migration
  0002_tenant_auth.sql). **Breaking** for an existing 0001-only deployment —
  see that migration's "Creating a tenant" section.
- `IntelligenceRouter` (Mode B/C routing to a host-configured backend
  endpoint, with safe fallback to the local engine).
- Event-triggered behaviour rules (`{kind:"event", eventName}`) +
  `fireEvent`/`fireNexaEvent` public API.
- Action Builder admin page + `navigate`/`link`/`webhook` action execution,
  with a confirm/cancel step in the widget for actions that require it.
- Lightweight conversation-context heuristic for short follow-up questions.

### Fixed
- Mobile full-screen chat layout: the CSS rule existed but nothing ever
  applied its class — widget never actually went full-screen on a phone.
  Found via a live mobile-viewport browser test; fixed by making the
  existing media query apply directly instead of needing a toggled class.
- `nexa_current_tenant()` raised a Postgres error on a missing or malformed
  JWT claim instead of failing safe to "no tenant". Found while verifying
  tenant isolation against a real local Postgres instance; fixed and
  re-verified (no claim / malformed claim / empty claim all now return zero
  rows with no error).
- `NexaStore.listRules`/`upsertRule` and `listActions` sent/read camelCase
  field names against snake_case Supabase columns (e.g. `tenantId` instead
  of `tenant_id`, `requiresConfirmation` instead of `requires_confirmation`)
  — would have failed silently or errored against a real Supabase project
  despite working in local/demo mode. Fixed with explicit row mappers,
  matching the pattern already used for knowledge items.

### Verified this session (see IMPLEMENTATION.md "Testing performed")
Real-browser interaction testing (desktop + mobile), all 10 characters
rendering distinctly, the full knowledge admin flow end to end, and the
new Phase 2 event/action/confirmation flows — all via headless Chromium,
not just typecheck/build. Tenant isolation verified against a real local
Postgres instance with six targeted cross-tenant tests.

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
