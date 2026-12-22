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
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
}} />
```

Full configuration reference: `API.md`. Per-character details: `CHARACTERS.md`.
Architecture, data flow and what's implemented vs. planned: `IMPLEMENTATION.md`.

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

- PDF, DOCX and image (OCR) text extraction (client-side, pdfjs-dist /
  mammoth / Tesseract.js), Excel (`.xlsx`/`.xls`, client-side, read-excel-file)
  and website page ingestion (server-side fetch, `nexa-website-ingest`) are
  all implemented.
  - PDF/DOCX/image/website each land as ONE reviewable item per file/page,
    not auto-split into separate Q&A pairs — tested against real converted
    documents and realistic FAQ HTML and confirmed that auto-splitting on
    blank lines either merges unrelated answers together or duplicates a
    line as both question and answer, since none of these formats reliably
    preserve "this question and this answer are one pair" at the
    text-extraction level. Structuring is left to the review step, same as
    the brief's own ingestion pipeline describes.
  - Excel IS auto-split per row (like CSV) because a spreadsheet has real
    row/column structure, unlike free text — reliable here where it isn't
    for the formats above. Needs "question"/"answer" columns, first sheet.
  - OCR (Tesseract.js, English + German) runs in the admin dashboard only —
    the admin build bundles its own worker, WASM core and trained-data
    files (~5.6MB) so nothing is fetched from Tesseract.js's default CDN at
    runtime; the public-facing widget is unaffected. It transcribes visible
    text only; it does not understand what an image shows.
- Audio/video transcription (`.mp3`/`.wav`/`.mp4`/`.mov`) runs a local
  Whisper model (whisper-tiny, multilingual, quantized) entirely in the
  browser via onnxruntime-web/WASM — no paid API, nothing leaves the
  admin's tab. Admin-only, EN+DE, one reviewable item per file like
  PDF/DOCX. Verified live (real speech in, correct words recognised). Its
  model files are self-hosted, like OCR's, and are the biggest of the
  optional downloads at ~58MB (vs ~5.6MB for OCR) — see IMPLEMENTATION.md
  for the accuracy caveat (the tiny model trades size for accuracy; it can
  mishear words even on clear speech) before relying on it for anything
  high-stakes.
- Deep-learning embedding-based retrieval. Mode A now blends Fuse fuzzy
  matching with a local lexical-semantic layer (IDF-weighted bag-of-words
  cosine similarity, bilingual EN/DE stopwords) that catches paraphrases
  sharing distinctive words — see IMPLEMENTATION.md. It will not catch a
  paraphrase with no shared vocabulary at all; that still needs an admin
  synonym entry or a true embedding model, which is out of scope for a
  dependency-free local mode.
- Voice input/output now uses the browser's own Web Speech API (no paid
  provider, no audio leaves the browser): a mic button for speech-to-text
  and a mute/unmute toggle for text-to-speech on replies, muted by default.
  Support is uneven across browsers (strong in Chrome/Edge, partial in
  Safari, largely absent in Firefox) — the controls only appear when the
  browser actually exposes the corresponding API. See IMPLEMENTATION.md.
- Direct Ollama/Claude/OpenAI/Gemini calls from the browser — `IntelligenceRouter`
  routes to a host-configured backend endpoint instead (Mode B/C). A
  reference backend for that endpoint is now included
  (`supabase/functions/nexa-ai-proxy`), grounding each provider in the
  tenant's approved knowledge so it can't invent answers — but it hasn't
  been run against real provider APIs in this
  project's own testing (see IMPLEMENTATION.md); deploy and smoke-test it
  yourself before relying on it.
- `form`/`custom` actions — `navigate`, `link` and `webhook` are implemented.
- Conversation analytics: Overview and Conversation Management now read real
  logged turns (volume, escalation rate, top questions, unanswered
  questions) — see IMPLEMENTATION.md. Thumbs-up/down satisfaction scoring is
  not implemented.
- Screen-reader/accessibility pass and load/performance testing.

Database access is attack-tested against a real Postgres, PostgREST and Deno
with `npm run test:security`; it has not run on a hosted Supabase project yet.

See `IMPLEMENTATION.md` for the phase-by-phase breakdown this maps to.
