# NEXA — Universal Animated Digital Assistant

An embeddable, animated digital assistant for Top in Tech, built to drop into
any website, web app, SaaS product or online store. Ten distinct animated
characters, a local (no-paid-AI-required) intelligence engine, and an admin
dashboard for configuring it without writing code.

**Status: Phases 1 and 2 complete and builds clean** (10 characters, local
intelligence, admin dashboard, all ingestion types, semantic retrieval,
voice I/O, behaviour rules, AI provider adapters). Phase 3 (3D characters,
deeper application awareness, deployment automation) is not started — see
`IMPLEMENTATION.md` for the exact line between what works today and what's
planned, and its "Add NEXA to a new client project" checklist for the
repeatable setup (widget + an admin tab inside the client's own dashboard).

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

```bash
npm install github:greenbitesmarburg/nexa
```

```tsx
import { NexaAssistant } from "@topintech/nexa-widget/react";
import "@topintech/nexa-widget/react/style.css";

<NexaAssistant config={{
  tenantId: "acme",
  character: "emma",
  languages: ["en", "de"],
  defaultLanguage: "en",
  theme: "light",
  position: "bottom-right",
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
}} />
```

Full configuration reference: `API.md`. Per-character details: `CHARACTERS.md`.
Architecture, data flow and what's implemented vs. planned: `IMPLEMENTATION.md`.

## Admin dashboard, as a tab in the client's own site

**React/Next.js:** install the pre-compiled component (real JS + types +
CSS, no bundler config needed) and mount it, sharing the host app's own
Supabase session for one login:

```tsx
import { AdminApp } from "@topintech/nexa-widget/admin";
import "@topintech/nexa-widget/admin/style.css";

<AdminApp tenantId="acme" supabase={yourSupabaseClient} />
```

**Any other stack:** host `dist-admin/` (built with `npm run build:admin`)
anywhere static, then add one iframe as a tab/route instead:

```html
<iframe src="https://admin.<tenant-domain>/?tenant=<tenantId>" style="width:100%;height:100%;min-height:640px;border:0"></iframe>
```

See `IMPLEMENTATION.md` → "Embedding the admin dashboard" for details, and
→ "Add NEXA to a new client project"
for the full repeatable checklist.

## Running against Supabase (optional)

Without `supabaseUrl`/`supabaseAnonKey`, the widget and admin dashboard both
run against `localStorage` — enough to demo everything end to end. To persist
knowledge, rules and conversations centrally:

1. Run `supabase/migrations/0001_init.sql` in the SQL editor (or `supabase db push`).
   It only creates `nexa_*` objects, so it can share a project with a website.
2. Add the client and its first administrator, as shown at the end of that file.
3. Pass the project's URL and **publishable** key to the widget config and to the
   dashboard's `.env` (copy `.env.example`).
4. Optional functions, each deployed with `--no-verify-jwt`: `nexa-action`
   (webhook actions), `nexa-website-ingest`, `nexa-ai-proxy`.

Visitors can only read published content and add to their own conversation;
administrators sign in. See `IMPLEMENTATION.md` → "Security & tenant isolation".

## Multi-client / multi-tenant use

One NEXA codebase serves many client implementations. Everything that
differs per client — branding, knowledge, behaviour rules, Supabase
credentials — lives in `NexaConfig` and in tenant-scoped database rows
(`tenant_id` on every table), never in this source tree. A new client needs
no code change: a new `tenantId`, a Character Studio configuration, and its
own knowledge base.

## What is NOT implemented yet (be accurate about this)

All knowledge ingestion types (manual, text/markdown/JSON/CSV, PDF, DOCX,
Excel, image OCR, website pages, audio/video transcription), semantic
retrieval, voice I/O, behaviour rules, conversation analytics and AI
provider adapters (Mode B/C) are implemented — see `IMPLEMENTATION.md` for
each one's real caveats (e.g. the Whisper model's accuracy trade-off,
browser support gaps for voice, PDF/DOCX/website landing as one reviewable
item per file rather than auto-split). What's genuinely still missing:

- `form`/`custom` actions (`navigate`, `link` and `webhook` are implemented).
- Thumbs-up/down satisfaction scoring (analytics otherwise reads real data).
- A true embedding model for paraphrases sharing no vocabulary at all (Mode
  A's lexical-semantic layer catches paraphrases that share distinctive
  words, not every paraphrase).
- The AI proxy (Mode B/C reference backend) hasn't been smoke-tested
  against a real provider API yet — deploy and test it yourself first.
- Screen-reader/accessibility pass and load/performance testing.
- Running `npm run test:security`'s checks against a real hosted Supabase
  project (it's attack-tested against a real local Postgres/PostgREST/Deno
  stack, not a live one yet).

See `IMPLEMENTATION.md` for the phase-by-phase breakdown this maps to.
