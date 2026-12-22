# NEXA — Universal Animated Digital Assistant

An embeddable, animated digital assistant for Top in Tech, built to drop into
any website, web app, SaaS product or online store. Ten distinct animated
characters, a local (no-paid-AI-required) intelligence engine, and an admin
dashboard for configuring it without writing code.

**Status: Phase 1 (functional foundation) complete and builds clean.**
Phase 2 (semantic retrieval, voice, behaviour-rule automation beyond keyword
triggers, AI providers) and Phase 3 (3D characters, production multi-tenant
auth, deployment automation) are not started — see `IMPLEMENTATION.md` for
the exact line between what works today and what's planned.

## What's in this repository

```
src/core/          Shared types, 10 character definitions, animation state
                    machine, SVG character renderer
src/intelligence/  Local intelligence engine (keyword + fuzzy matching),
                    knowledge-file parsers, Supabase/localStorage data store
src/widget/         Embeddable chat widget: single-script entry (embed.ts)
                    and React/Next.js entry (react.tsx)
src/admin/          Admin dashboard (Overview, Character Studio, Knowledge
                    Centre, Response Builder, Behaviour Rules, Conversation
                    Management, Playground, Integration Centre)
supabase/           Database schema + row-level-security policies
demo/               Minimal single-script integration example
scripts/            Widget bundler (esbuild)
```

## Quick start

```bash
npm install
npm run build          # builds dist/nexa-widget.js and dist-admin/
npm run dev:admin       # admin dashboard at http://localhost:5173 (local/demo mode, no Supabase needed)
```

Open `demo/index.html` directly in a browser after `npm run build:widget` to
see the minimal single-script integration (defaults to local/demo storage,
so no backend is required to try it).

## Minimal integration (any website)

```html
<script src="https://cdn.yourdomain.com/nexa-widget.js"
  data-tenant="acme"
  data-character="emma"
></script>
```

## React / Next.js integration

```tsx
import { NexaAssistant } from "@topintech/nexa-widget/react";

<NexaAssistant config={{
  tenantId: "acme",
  character: "emma",
  languages: ["en", "de"],
  defaultLanguage: "en",
  theme: "light",
  position: "bottom-right",
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
}} />
```

Full configuration reference: `API.md`. Per-character details: `CHARACTERS.md`.
Architecture, data flow and what's implemented vs. planned: `IMPLEMENTATION.md`.

## Running against Supabase (optional)

Without `supabaseUrl`/`supabaseAnonKey`, the widget and admin dashboard both
run against `localStorage` — enough to demo everything end to end. To persist
knowledge, rules and conversations centrally:

```bash
supabase db push   # or paste supabase/migrations/0001_init.sql into the SQL editor
```

Then pass your project's URL and anon key in config (widget) or `.env`
(admin dashboard — copy `.env.example`).

## Multi-client / multi-tenant use

One NEXA codebase serves many client implementations. Everything that
differs per client — branding, knowledge, behaviour rules, Supabase
credentials — lives in `NexaConfig` and in tenant-scoped database rows
(`tenant_id` on every table), never in this source tree. A new client needs
no code change: a new `tenantId`, a Character Studio configuration, and its
own knowledge base.

## What is NOT implemented yet (be accurate about this)

- OCR, audio/video transcription, PDF/DOCX extraction, website crawling for
  knowledge ingestion (Phase 1 supports manual entry, .txt, .md, .json, .csv).
- Semantic/embedding-based retrieval (Phase 1 is keyword + fuzzy matching).
- Voice input/output (UI has a mute toggle; no TTS/STT provider wired).
- Self-hosted (Ollama) and external AI (Claude/OpenAI/Gemini) provider
  adapters — the config shape exists (`intelligenceMode`), the adapters don't.
- Action registry beyond navigate/link quick actions — cart, order-status,
  appointment-booking integrations need per-client adapters (Phase 2/3).
- Production-grade multi-tenant auth on Supabase RLS (current policies are
  open and meant for single-tenant/demo use — see the migration's TODO).
- Conversation analytics (satisfaction, completed actions) beyond raw logs.

See `IMPLEMENTATION.md` for the phase-by-phase breakdown this maps to.
