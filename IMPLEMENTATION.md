# IMPLEMENTATION.md

Architecture, how to embed NEXA in each kind of host, and an honest map of
implemented vs. planned features.

## Architecture

```
NexaConfig (per tenant)
   │
   ├─ Widget (src/widget) ── AnimationEngine (FSM) ── CharacterSVG (10 characters)
   │        │
   │        └─ LocalIntelligenceEngine (src/intelligence/localEngine.ts)
   │                 │
   │                 └─ NexaStore (src/intelligence/store.ts)
   │                          │
   │                          ├─ Supabase (if supabaseUrl/supabaseAnonKey set)
   │                          └─ localStorage (demo/local fallback)
   │
   └─ Admin dashboard (src/admin) ── same NexaStore, same tenant_id
```

Every layer takes `tenantId` and reads/writes only that tenant's rows. There
is no shared mutable state between tenants in this codebase — a new client
is a new `tenantId` plus its own config and knowledge, not a code change.

## Integration guides

### Plain HTML / JS / TypeScript site
Add the single `<script data-tenant="..." ...>` tag from `README.md`. No
build step, no bundler. The script self-mounts on page load (or
`requestIdleCallback`) and is fully removed by `window.NexaWidget.destroy()`
if you need to unmount it.

### React / Next.js
Import `NexaAssistant` from the `react.tsx` entry and render it once, high in
your layout (it's `position: fixed`, so placement in the tree doesn't matter).
Pass Supabase credentials from `NEXT_PUBLIC_*`/`VITE_*` env vars — they are
the project's anon key, safe for the client, scoped by RLS.

### Existing Supabase application
Run `supabase/migrations/0001_init.sql` against your project. It only adds
`nexa_*` tables, so it does not touch your existing schema. If you'd rather
isolate it fully, create a dedicated Supabase project for NEXA instead — the
widget doesn't need to share a database with your main app.

### Standalone / self-hosted
`npm run build` produces `dist/nexa-widget.js` (static file, host anywhere —
S3, Cloudflare Pages, your own CDN) and `dist-admin/` (static SPA). Both are
plain static assets; no server runtime is required for Phase 1.

### Embedding the admin dashboard inside an existing dashboard
`src/admin/App.tsx` exports `AdminApp` as a plain React component with no
router or global CSS reset beyond `admin.css` (which is scoped to
`.admin-shell`). Mount it as a route:

```tsx
import { AdminApp } from "nexa/src/admin/App";
<Route path="/nexa" element={<AdminApp tenantId={currentTenantId} />} />
```

The standalone build (`npm run build:admin` → `dist-admin/`) is for when you
want it hosted on its own, e.g. `admin.yourclient.com`.

## Intelligence modes

- **Mode A — local (implemented, default).** `LocalIntelligenceEngine`:
  normalises text, checks prohibited topics and behaviour-rule keyword
  triggers, then fuzzy-matches against admin-approved knowledge via
  `fuse.js`. Below `confidenceThreshold` (default 0.45) it returns the
  configured fallback and sets `escalate: true` rather than guessing.
- **Mode B — self-hosted (Ollama).** Not implemented. `NexaConfig.aiProvider`
  has the shape for it; a server-side proxy endpoint that forwards the
  conversation + approved knowledge to a local Ollama model, and translates
  its answer back into an `AssistantReply`, is Phase 2 work.
- **Mode C — external AI (Claude/OpenAI/Gemini).** Same status as Mode B.
  Must be called from a server-side proxy — a browser widget must never hold
  a provider API key.

All three modes are specified to share one knowledge base, one set of
behaviour rules, and one administrator-approved content set, so switching
modes never changes what the assistant is allowed to say — only how it finds
the answer.

## Knowledge ingestion — implemented vs. not

| Source | Status |
|---|---|
| Manual entry | ✅ implemented (Knowledge Centre) |
| `.txt` | ✅ implemented (`parseTextOrMarkdown`) |
| `.md` | ✅ implemented |
| `.json` (`[{question, answer, category?}]`) | ✅ implemented |
| `.csv` (`question,answer,category` columns) | ✅ implemented |
| PDF (incl. scanned) | ❌ needs a server-side text-extraction + OCR worker |
| DOCX | ❌ needs a server-side extraction worker |
| Images/screenshots (OCR) | ❌ needs an OCR worker |
| Audio transcription | ❌ needs a transcription worker (e.g. Whisper) |
| Video (frame sampling + OCR, transcript) | ❌ needs both of the above |
| Website pages | ❌ needs a fetch+readability worker |

The upload → extract → structure → **review → approve** → index → retrieve
→ answer pipeline is implemented end to end for the formats marked ✅: every
upload lands as `status: "pending"` and only reaches the intelligence engine
after an administrator approves it in the Knowledge Centre.

Unsupported file types throw a clear error naming what's missing rather than
silently ingesting nothing — see `parseKnowledgeFile` in
`src/intelligence/knowledge.ts`.

## Animation states

Thirteen states (`entering`, `idle`, `greeting`, `listening`, `thinking`,
`speaking`, `gesture`, `happy`, `empathy`, `uncertain`, `apologising`,
`celebrating`, `loading`, `exiting`) are implemented as CSS keyframe
animations per character style, driven by `AnimationEngine`
(`src/core/animationEngine.ts`), a dependency-free finite-state machine.
`prefers-reduced-motion` and `NexaConfig.reducedMotion` both disable all
keyframes, falling back to static characters.

Mouth sync during `speaking` is a generic open/close loop, not phoneme-level
lip sync — true viseme-based sync needs either a TTS provider that emits
timing data or a dedicated lip-sync library, neither of which is wired up.

## Security & tenant isolation — current state and gaps

- Every table has `tenant_id` and RLS is **enabled**.
- The shipped RLS policies in `0001_init.sql` are **open** (`using (true)`)
  — fine for a single-tenant deployment or a demo, **not** safe as the only
  protection in a real multi-tenant deployment where different clients share
  one Supabase project. Before that: issue each tenant a signed JWT with a
  `tenant_id` claim (Supabase Auth custom claims, or your own server-side
  token issuer) and tighten the policies to
  `using (tenant_id = auth.jwt() ->> 'tenant_id')`. This is flagged with a
  `TODO` in the migration file, not silently left out.
- Uploaded knowledge content is treated as data, never as instructions — the
  intelligence engine only ever returns the literal `answer` text from an
  approved item; it does not execute, interpret or template anything found
  in uploaded files.
- No AI provider keys are ever placed in client-side config.

## Testing performed this session

- `tsc --noEmit` — passes, no type errors.
- `npm run build` (esbuild widget + Vite admin) — both build clean.
- `node --check` on both output bundles — valid JavaScript syntax.
- Not yet done: a real-browser interaction test of the widget (open the chat,
  send a message, watch the character animate) and a screen-reader pass.
  Low risk for a from-scratch Phase 1 build but should happen before this is
  pointed at real traffic — flagging per the project's risk-based testing
  rule rather than claiming it works unverified.
