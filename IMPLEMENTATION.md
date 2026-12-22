# IMPLEMENTATION.md

Architecture, how to embed NEXA in each kind of host, and an honest map of
implemented vs. planned features.

## Architecture

```
NexaConfig (per tenant)
   │
   ├─ Widget (src/widget) ── AnimationEngine (FSM) ── CharacterSVG (10 characters)
   │        ├─ LocalIntelligenceEngine (src/intelligence/localEngine.ts)
   │        └─ WidgetStore (src/intelligence/widgetStore.ts)
   │                 ├─ Supabase, as a visitor: two database functions, nothing else
   │                 └─ localStorage (demo/local fallback)
   │
   └─ Admin dashboard (src/admin)
            └─ NexaStore (src/intelligence/store.ts)
                     ├─ Supabase, as a signed-in administrator, limited by RLS
                     └─ localStorage (demo/local fallback)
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
the project's URL and publishable key, which are safe in public code.

### Existing Supabase application
Run `supabase/migrations/0001_init.sql` against your project. It only adds
`nexa_*` objects and stops if one of those names is taken, so it does not touch
your existing schema. Undo it with `supabase/rollback/0001_init.rollback.sql`
(this deletes all NEXA data). If you'd rather
isolate it fully, create a dedicated Supabase project for NEXA instead — the
widget doesn't need to share a database with your main app.

### Standalone / self-hosted
`npm run build` produces `dist/nexa-widget.js` (static file, host anywhere —
S3, Cloudflare Pages, your own CDN) and `dist-admin/` (static SPA). Both are
plain static assets; no server runtime is required for Phase 1.

### Embedding the admin dashboard inside an existing dashboard

**React / Next.js (recommended): install the pre-compiled `AdminApp`
component.** It ships as real compiled JS + bundled type declarations +
CSS — not raw TSX — so no bundler configuration (no `transpilePackages`,
no Babel/webpack loader change) is needed in any React or Next.js project:

```bash
npm install github:greenbitesmarburg/nexa
```

```tsx
import { AdminApp } from "@topintech/nexa-widget/admin";
import "@topintech/nexa-widget/admin/style.css";

<AdminApp tenantId="acme" supabase={yourSupabaseClient} />
```

Pass your own `supabase` client to make `AdminApp` reuse that client's
existing session, so sign-in is the host app's own — not a second login —
as long as the signed-in user has a row in `nexa_admins` for that tenant
(see `supabase/migrations/0001_init.sql`'s own comment). Create that
`supabase` client, and render `AdminApp`, from a Client Component (a file
starting `"use client"`) — a Server Component can't pass a Supabase client
instance as a prop across the React Server Components boundary (it isn't
serializable; this fails to build with a stack-overflow error, not a
helpful one, if you try). Without `supabase` it shows its own sign-in form
instead. `react`/`react-dom` are peer dependencies — `^18.3.1 || ^19.0.0`,
resolved to the host app's own copy, never duplicated — and both
components carry a `"use client"` directive of their own so Next.js's App
Router treats them as client components rather than trying to server-render
them as if they were plain Server Components. The knowledge-ingestion
parsers it needs (PDF, DOCX, Excel) are bundled in, and OCR (Tesseract.js)
stays a dynamically-imported, lazy-loaded chunk that only downloads if OCR
ingestion is actually used. Audio/video transcription (Whisper) is the one
exception: this component build swaps it for a stub that throws a clear
error if called, because its real dependency (onnxruntime-web, via
@huggingface/transformers) contains dead code with a WASM-asset `new URL()`
reference that Next.js's Turbopack statically analyses and hard-fails the
whole build on, for any page that imports `AdminApp` at all — confirmed by
building and running a fresh `create-next-app` (Next.js 16.5.3, React 19)
with this package installed; `vite.lib.config.ts`'s alias is what makes
that swap, only for this one entry point. The standalone `dist-admin/`
build (below) isn't affected and keeps full transcription support — use it
for that one ingestion type if you need it. This is confirmed via a real
build each time, not assumed: `vite.lib.config.ts`, `src/admin/lib.ts`,
`src/widget/react.tsx` — the widget's `NexaAssistant` component ships the
same way, at `@topintech/nexa-widget/react`.

`dist-lib/` is committed to this repo (not gitignored, unlike `dist/` and
`dist-admin/`) and must be rebuilt (`npm run build:lib`) and committed
alongside any change to `src/admin/*`, `src/widget/react.tsx` or
`src/core/*` — it is NOT rebuilt automatically at install time. An earlier
version relied on npm's `prepare` lifecycle script to build it fresh on
every install, including via `npm install github:...`; dropped after
real-world testing (Top in Tech's integration) found it ran unpredictably
on a clean install on Vercel — sometimes skipped, sometimes not, same
command and cache. Committing the real build is the same pattern most
packages installed via git dependency use, and it's deterministic.

**Any other stack (plain HTML, Vite without React, Rails, etc.), or no
React project to install into yet: an iframe tab.** Build and host
`dist-admin/` once per tenant (any static host — see "Standalone /
self-hosted" above), then add one tab/route that renders it:

```html
<iframe
  src="https://admin.<tenant-domain>/?tenant=<tenantId>"
  style="width:100%; height:100%; min-height:640px; border:0"
  title="NEXA assistant settings"
></iframe>
```

Works the same in any stack that can render an iframe, with one trade-off:
sign-in to NEXA's admin is separate from the host site's own login (the
iframe is its own origin, so it can't receive a parent-page auth token) —
acceptable for a settings tab, same as embedding most third-party SaaS
admin consoles, and the only option when the host site has no React/Next.js
app of its own to install a component into (e.g. a plain static marketing
site with no existing dashboard).

**Sign-in inside the iframe, verified:** confirmed with a real two-origin
test (separate localhost ports standing in for the host site and the
hosted admin, Playwright driving an actual Chromium) that a cross-site
iframe can both load and read/write `localStorage` from inside its own
frame with no error — that's the mechanism Supabase's client uses to
persist a session (`auth.storageKey: "nexa-admin-auth"`, set in
`src/intelligence/store.ts` so it never collides with a host site's own
Supabase session), so sign-in and staying signed in both work. Current
browsers partition that storage per (top-level site, iframe origin) rather
than blocking it, so the admin session is scoped to that one embedding —
expected, not a bug.

**Framing must be restricted to the client's own domain — this was NOT
set anywhere and needed fixing.** Nothing previously stopped `dist-admin/`
from being framed by *any* site, which is a real clickjacking risk on a
page with a password field. `X-Frame-Options` doesn't support an
allowlist in current browsers; the fix is a `Content-Security-Policy:
frame-ancestors` response header, since a `<meta>` tag can't set
`frame-ancestors` at all. Added `vercel.admin.json.example` at the repo
root — copy it to `vercel.json` alongside the deployed `dist-admin/` build
and fill in the real domain(s). Verified with the same two-origin test:
identical page, same header, loads and signs in fine when framed from the
allowed origin, and the browser outright blocks the frame (confirmed via
the browser's own CSP violation message, not just "looks blank") when
framed from any other origin. For a non-Vercel static host, set the same
header however that host configures response headers (e.g. an Nginx
`add_header Content-Security-Policy "frame-ancestors 'self'
https://<client-domain>";`).

### Add NEXA to a new client project — the repeatable checklist
1. Pick the client's `tenantId` (short, stable, lowercase slug).
2. Supabase: either their own project (run `supabase/migrations/0001_init.sql`,
   add a `nexa_tenants` row and a `nexa_admins` row for each admin's Supabase
   Auth user id — see the migration's own comment) or omit
   `supabaseUrl`/`supabaseAnonKey` entirely to run on localStorage for a demo.
3. Widget on their site: the single `<script data-tenant="...">` tag (any
   site) or `<NexaAssistant config={{...}} />` (React/Next.js) — see
   `README.md`.
4. Admin tab in their own dashboard: if it's a React/Next.js app, `npm install`
   the package (pin to a commit SHA from the changelog below, e.g.
   `npm install github:greenbitesmarburg/nexa#<sha>`) and mount
   `<AdminApp tenantId supabase={...} />` for one shared login (no bundler
   change needed — see above). Otherwise, build and host `dist-admin/` for
   that tenant and add it as an iframe tab — **copy
   `vercel.admin.json.example` to `vercel.json` (or the equivalent header
   config for another static host) and fill in that client's real domain
   first**, so the admin login page can't be framed by anyone else. (No
   dashboard of their own yet? Just share the hosted `dist-admin/` URL
   directly — no iframe, no framing risk, skip that header.)
5. In Character Studio, set the character, greeting, languages and brand
   colour; in Knowledge Centre, add their first approved content before
   switching anything from demo/local mode to live Supabase.

## Intelligence modes

- **Mode A — local (implemented, default).** `LocalIntelligenceEngine`:
  normalises text, checks prohibited topics and behaviour-rule keyword
  triggers, then fuzzy-matches against admin-approved knowledge via
  `fuse.js`. Below `confidenceThreshold` (default 0.45) it returns the
  configured fallback and sets `escalate: true` rather than guessing.
- **Mode B — self-hosted (Ollama)** and **Mode C — external AI (Claude/
  OpenAI/Gemini).** Implemented: `IntelligenceRouter` calls a server-side
  endpoint (`NexaConfig.aiProvider.endpoint`, never the provider directly
  from the browser), with a reference backend included
  (`supabase/functions/nexa-ai-proxy`) that grounds the model in the
  tenant's approved knowledge. See "AI provider adapters" below for its one
  real caveat: not yet smoke-tested against a live provider API.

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

Seventeen states: `entering`, `idle`, `greeting`, `listening`, `thinking`,
`searching`, `loading`, `speaking`, `gesture` (pointing), `recommending`,
`happy`, `success` (task completed), `celebrating` (also excitement),
`empathy` (also concern and acknowledging a complaint), `uncertain`,
`apologising`, `exiting`.

- **Which state plays**: `AnimationEngine` (`src/core/animationEngine.ts`),
  dependency-free. Any reaction can follow any other; unknown names fall back
  to `idle`. Replies hold for roughly their reading time (`holdForText`).
- **What a state looks like**: a pose in `src/core/rig/poses.ts` (joint
  targets, facial expression, optional cue or prop) shared by all characters,
  with per-character overrides. Arms use two-bone IK, so limbs cannot detach.
- **Motion**: `src/core/character.css`. Joints ease between poses; loops run
  on separate wrapper elements on top.
- **Gaze** follows the pointer; animation pauses while off screen
  (`src/core/rig/runtime.ts`).
- **Reduced motion** (`prefers-reduced-motion` or `NexaConfig.reducedMotion`)
  removes all movement but keeps the pose, expression and cue of each state.

While the browser voice is on, `speaking` lasts as long as the voice does. The
mouth itself is an irregular loop, not phoneme-level lip sync, which would need
a TTS provider that emits timing data.

## Security & tenant isolation — current state and gaps

| Caller | Identity | Can do |
|---|---|---|
| Visitor | Publishable key, no token | Load published content (`nexa_widget_bootstrap`), append to a conversation (`nexa_log_message`). No privilege on any `nexa_` table. |
| Signed-in customer of the host site | Host's own login | The same as a visitor. |
| Viewer / editor / admin | Supabase Auth user listed in `nexa_admins` for the tenant | Viewer reads knowledge, rules, replies and conversations. Editor also changes the first three. Admin also manages actions and can delete conversations. |
| Edge functions | Project secret key | Full access; each filters by tenant. |

- **NEXA issues no tokens.** The earlier design signed its own `authenticated`
  token for anyone holding the public widget key. That let a visitor read all
  conversations, change knowledge and webhook addresses, and pass the host
  site's own "signed-in users" rules. It also needed the legacy JWT secret,
  which Supabase's current signing keys don't expose
  ([docs](https://supabase.com/docs/guides/auth/signing-keys)). `nexa-auth`,
  the widget key and migration 0002 are gone.
- **Use publishable and secret keys.** Supabase's docs (read 2026-12-22) say the
  legacy `anon` and `service_role` keys work until the end of 2026
  ([docs](https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys)).
- **Memberships are added in SQL only**, so no dashboard user can grant access.
  A NEXA administrator is also an ordinary signed-in user of the host project
  and has whatever the host gives any signed-in user.
- **Rate limits** (per minute per address; whole assistant): messages 60; 5,000
  an hour, plus 300 a day per conversation. Webhook actions 5; 300 an hour. AI
  answers 10; `ai_daily_limit` a day. Addresses are stored as salted hashes and
  removed after about two days. Loading published content is not limited.

Known limits:
- In local mode replies are produced in the browser, so a visitor can log a
  false "assistant" line in their own conversation. Treat the log as unverified.
- Published knowledge, enabled rules and the prohibited-topics list are public
  by design: the widget answers from them in the browser.
- On a self-hosted Supabase without Cloudflare, a caller can choose their own
  `cf-connecting-ip`; make your proxy overwrite it. The whole-assistant limits
  still apply.
- `nexa-website-ingest` and `nexa-action` check an address before fetching it.
  A host that changes its DNS in between could still slip through.
- Webhook calls are not signed, so the receiver can't prove they came from NEXA.
- The sign-in form has no password reset or two-factor step.
- No audit log of administrator changes, automatic deletion of old
  conversations, or consent prompt yet. Not reviewed for GDPR compliance.
- Uploaded knowledge content is treated as data, never as instructions — the
  intelligence engine only ever returns the literal `answer` text from an
  approved item; it does not execute, interpret or template anything found
  in uploaded files.
- No AI provider keys are ever placed in client-side config.

## Phase 2 additions

- **Database access**: replaced since; see "Security & tenant isolation" above.
- **Mode B/C routing** (`src/intelligence/router.ts`): `IntelligenceRouter`
  picks local vs. a host-configured provider endpoint. It does NOT call
  Ollama/Claude/OpenAI/Gemini directly — a browser bundle must never hold a
  provider key. `aiProvider.endpoint` points at the HOST's own backend,
  which talks to the provider and returns a plain AssistantReply-shaped
  JSON body; on any failure or malformed response, the router falls back to
  the local engine rather than breaking the conversation.
- **Event-triggered behaviour rules**: a `BehaviourRule` can now have an
  `{ kind: "event", eventName }` trigger instead of a keyword, fired by the
  host app — `window.NexaWidget.fireEvent(tenantId, "order_completed")`
  (single-script) or `fireNexaEvent(tenantId, eventName)` (React) — for the
  brief's "successful order → celebration" kind of behaviour that isn't
  triggered by something the user typed. Configured in the admin's
  Behaviour Rules tab.
- **Action Builder + action execution** (`src/intelligence/actions.ts`,
  admin's Action Builder tab): `navigate`, `link` and `webhook` actions are
  implemented; `webhook` POSTs to a host URL. `form`/`custom` are accepted
  in the UI but return a clear "not implemented" result rather than
  pretending to succeed. Actions with `requiresConfirmation` show a
  Yes/Cancel prompt in the widget before running — verified live (see
  below): Cancel does nothing, Yes runs the action.
- **Lightweight conversation context**: a short follow-up message that
  scores too low alone is retried combined with the previous question
  before falling back — a heuristic, not real dialogue-state tracking.
- **Local lexical-semantic retrieval** (`src/intelligence/localEngine.ts`,
  `LexicalSemanticIndex`): Mode A now ranks every approved knowledge item by
  the *better* of its Fuse fuzzy-match score and an IDF-weighted
  bag-of-words cosine similarity score, with a short bilingual (EN/DE)
  stopword list removed first. This is classic statistical IR, not a
  deep-learning embedding model — no model host is in this environment's
  network allowlist, and shipping one to the browser would work against
  "keep the assistant lightweight". It genuinely fixes the paraphrase gap
  found during testing when the paraphrase still shares distinctive words:
  "do you do gift wrapping" against a knowledge item titled "Do you offer
  gift wrapping services?" scored 0.34 (below the 0.45 threshold, wrongly
  escalated) before this change, and 0.85 after — verified with a
  standalone script exercising the real engine class, not by inspection.
  It will not bridge a paraphrase with no shared vocabulary at all ("gift
  wrapping" vs. "present packaging") — that still needs an admin-configured
  synonym or a true embedding model.
- **Conversation analytics** (`NexaStore.listConversationTurns`, Overview
  and Conversation Management admin pages): reads back the turns
  `WidgetStore.logTurn` already wrote (Supabase or localStorage), and
  computes conversation count, message volume, escalation rate, "answered
  without escalation" percentage, most-asked questions (grouped by exact
  text, not semantic clustering), and a list of unanswered customer
  questions. Verified live with seeded conversation data across two
  sessions. Found and fixed a real bug while verifying this: the unanswered-
  questions filter computed the "is this user turn's reply an escalation"
  check using the index of the already-filtered (user-only) array instead
  of the original newest-first turns array, so it flagged the wrong
  question in a multi-turn session — confirmed wrong via screenshot, fixed,
  and re-verified with the same seeded data. Thumbs-up/down satisfaction
  scoring is not implemented — there's no UI to submit it yet.

- **AI provider adapters** (`supabase/functions/nexa-ai-proxy/index.ts`):
  a reference backend for `aiProvider.endpoint` — Mode B (Ollama) and Mode C
  (Claude/OpenAI/Gemini) were previously "bring your own backend" with no
  example. This one does: reads the tenant's approved knowledge (with the
  project's secret key), builds a system prompt that tells the
  model to answer only from those facts and say it isn't sure otherwise,
  calls the selected provider, and returns the same
  `{text, animation, confidence, escalate?}` shape the local engine returns.
  Provider keys are Supabase secrets, never in the browser. **Not exercised
  against real provider APIs in this project's own testing** — that would
  spend the project's money — but each provider's response-field
  extraction (`data.message.content` for Ollama, `data.content[0].text` for
  Claude, etc.) was verified against realistic fixture JSON matching each
  provider's documented response shape. The function itself runs in Deno in
  `npm run test:security`, with a stand-in for Claude. Smoke-test it on your
  own project before production.

- **Voice input/output** (`src/widget/useSpeech.ts`): wraps the browser's
  native Web Speech API — `SpeechRecognition` for speech-to-text and
  `speechSynthesis` for text-to-speech — rather than a paid STT/TTS
  provider. Both hooks feature-detect and the corresponding control (mic
  button, mute/unmute toggle) only renders when the browser actually has
  the API; support is genuinely uneven (good in Chrome/Edge, partial
  Safari, largely absent Firefox), so this degrades to "control hidden",
  never a broken button. Text-to-speech is muted by default — a widget that
  starts talking unprompted is a worse experience than one that waits to be
  asked, so the user opts in via the header toggle. Verified live: in
  headless Chromium (where both APIs exist) the mic and mute controls
  render, toggling mute actually flips `speechSynthesis.speak()` from
  never-called to called with the reply text (checked by intercepting the
  real `speak` call, not by reading the code).

- **Knowledge ingestion: PDF, DOCX, website** (`src/intelligence/fileExtract.ts`,
  `supabase/functions/nexa-website-ingest`, `draftKnowledgeItemFromDocument`
  in `knowledge.ts`): PDF text comes out via pdfjs-dist (client-side, its
  worker bundled locally — no CDN), DOCX via mammoth (client-side), and a
  website page via a server-side edge function (fetches the URL, strips
  `<script>`/`<style>`/comments, decodes entities) to avoid the browser's
  CORS restrictions on fetching arbitrary third-party pages. All three land
  as ONE pending knowledge item per file/page rather than being auto-split
  into separate Q&A pairs. This was a deliberate change after testing the
  obvious alternative (reusing the existing blank-line-based
  `parseTextOrMarkdown` splitter, which works fine for hand-written
  `.txt`/`.md`): against a real LibreOffice-converted FAQ document, it
  either merged two unrelated Q&A pairs into one item (when the document's
  paragraph breaks didn't align with the original blank lines) or split a
  question from its own answer into two separate rows, each duplicated as
  both question and answer. The same failure mode was confirmed against
  realistic FAQ HTML (`<p>` per question, separate `<p>` per answer — a
  common markup pattern). Rather than build a fragile, over-engineered
  heuristic for an inherently hard problem, a document/page lands as one
  item with its full extracted text, which the admin splits or edits during
  review — matching the brief's own "Upload → Extract → Structure → Review
  → Approve" pipeline, where structuring is explicitly a human step.
  Answer text over 4000 characters is truncated with a note, since a whole
  document as one knowledge-item answer isn't useful to Mode A's matching
  otherwise. OCR and audio/video transcription remain unimplemented: no
  dependency-free model fits "no paid AI" plus "keep the assistant
  lightweight" in this environment (Tesseract.js, the usual free option,
  downloads a multi-megabyte language model at runtime).

- **Excel ingestion** (`extractXlsxRows` in fileExtract.ts, `parseXlsxRows`
  in knowledge.ts, via `read-excel-file`): unlike PDF/DOCX/website, a
  spreadsheet has real row/column structure, so auto-splitting each row
  into its own knowledge item is reliable — same convention as the existing
  CSV parser (a `question`/`answer`/optional `category` header row).
  Verified live with a real `.xlsx` file (built with `openpyxl`): two rows
  in, two correctly separated, correctly labelled items out.
  **Dependency note**: the obvious first choice, the `xlsx` (SheetJS)
  package, has an unpatched prototype-pollution and ReDoS advisory with "no
  fix available" on the npm registry (the maintainers publish patched
  builds only via their own CDN, not npm) — not acceptable for a tool that
  parses untrusted uploaded files. `exceljs` was tried next and rejected
  for the same reason: a transitive dependency (`unzipper`) has an
  unpatched Zip Slip arbitrary-file-write advisory. `read-excel-file` has
  neither issue (`npm audit` confirms) and was used instead.
- **OCR** (`extractImageOcrText` in fileExtract.ts, via Tesseract.js, WASM,
  admin-dashboard only): the coordinator correctly pointed out that the
  "lightweight widget" concern doesn't apply here, since OCR only runs in
  the admin build, not the public widget. Tesseract.js defaults to fetching
  its worker script, WASM core and language trained-data from
  `cdn.jsdelivr.net`, which is outside this project's allowed network
  hosts — so all of those are bundled locally instead:
  `src/admin/public/tesseract/` (worker script + WASM core, copied from
  `node_modules`) and `src/admin/public/tessdata/` (English + German
  trained data, ~5.6MB combined, fetched once from
  `raw.githubusercontent.com/tesseract-ocr/tessdata_fast`, which this
  environment does allow, and committed to the repo so a fresh clone needs
  no further download). Verified live end-to-end: uploaded a real
  generated test image reading "Store hours: Mon-Fri 9am to 6pm", with
  network-request logging confirmed zero requests left the page's own
  origin, and the OCR'd text came back correct. Lands as one reviewable
  item per image, same reasoning as PDF/DOCX/website above — OCR output is
  free text with no inherent Q&A structure either.
- **Audio/video transcription** (`extractAudioVideoText` in fileExtract.ts,
  admin-dashboard only): initially investigated and found blocked —
  huggingface.co, where every practical free Whisper model distribution
  lives, was outside this project's allowed network hosts. Once
  huggingface.co was added to the allowlist (and, discovered during
  testing, a second host, `us.aws.cdn.hf.co` — Hugging Face's file
  downloads now redirect through their "Xet" storage backend rather than
  being served directly), the actual model weights became reachable and
  were verified as real ONNX binaries (not HTML error pages) before use.
  - **Model**: `Xenova/whisper-tiny` (multilingual, quantized `q8`
    encoder + merged decoder) via `@huggingface/transformers`
    (the maintained successor to `@xenova/transformers`, which was
    rejected — see dependency note below). Runs through onnxruntime-web's
    WASM backend, single-threaded (no cross-origin-isolation headers
    required). All model files (~44MB) and the ONNX Runtime WASM engine
    (~14MB) are bundled with the admin build and served from its own
    origin, same reasoning as Tesseract.js's OCR assets above.
  - **Audio decoding**: the browser's own Web Audio API
    (`decodeAudioData` + `OfflineAudioContext` to resample to mono
    16kHz) — this is also why video files work, not just audio: it
    decodes whatever codec the browser itself supports for a video's
    audio track, the same as a native `<video>` element.
  - **Dependency note**: `@xenova/transformers` was tried first and
    rejected — `npm audit` showed 7 vulnerabilities (1 critical, 5 high)
    from its dependency on an old `onnxruntime-web`/`protobufjs` (code
    injection, prototype pollution, DoS — serious for a build that parses
    untrusted uploaded files) and a vulnerable `sharp`. `@huggingface/transformers`
    (the actively maintained successor) introduced zero new vulnerabilities
    beyond the pre-existing dev-only `esbuild`/`vite` advisories.
  - **Build-size fix**: `onnxruntime-web`'s default WebGPU-capable entry
    statically references a WASM binary that Rollup/Vite then bundled as a
    dead ~26MB build asset (never actually fetched, since the code points
    onnxruntime-web at the self-hosted files above) — fixed in
    `vite.admin.config.ts` by aliasing to the plain WASM-only entry and
    selecting the "extern wasm" build condition, which keeps the WASM
    binary external instead of bundling/inlining it. Confirmed removed
    from the build output after the fix.
  - **Verified live**: real end-to-end test via Playwright — uploaded a
    generated speech `.wav` to the running admin dashboard, confirmed the
    file is correctly recognised as audio, transcribed, and lands as a
    pending `audio-transcript` knowledge item, with zero failed requests
    (no attempted calls to huggingface.co or any CDN at runtime — the
    self-hosted files are used, matching the OCR module's network-isolation
    check). Also exercised the German path the same way.
  - **Honest accuracy caveat**: tiny is the smallest, least accurate
    Whisper size (traded for its much smaller download). Testing it
    against clear synthesised speech (espeak-ng, both English and German)
    showed it reliably extracts real signal — e.g. "hello world" came back
    as "The world" (correct word recognised, one missed, nothing hallucinated
    wholesale) — but is not reliable word-for-word, and synthetic TTS
    voices are a harder case for Whisper than natural human speech to
    begin with (no real recorded human-speech sample was available to test
    against in this environment). Treat this module's accuracy as "good
    enough to draft a reviewable transcript for an admin to correct",
    exactly like the brief's own review step assumes for every ingestion
    type — not as a verbatim, trustworthy transcript. A larger Whisper size
    (base/small) would likely improve accuracy at the cost of a bigger
    download; that trade-off is a product decision, not a technical one.

## Changelog — version to commit, for pinning

Client projects installing via git dependency should pin to a commit SHA
(`npm install github:greenbitesmarburg/nexa#<sha>`), not `#main`, so an
unrelated later change can't break their build.

| `package.json` version | Commit  | What changed |
|---|---|---|
| 0.1.0 | `196d971` | First version of `AdminApp`/`NexaAssistant` as installable compiled components. React 18 only; `dist-lib` built via `prepare` at install time (later found unreliable); no Turbopack/onnxruntime fix. |
| 0.2.0 | `43c8660`–`e97d15e` | React 19 support; fixed the Turbopack build failure caused by onnxruntime-web's dead code (audio/video transcription unavailable via the compiled admin component as a result — see "Embedding the admin dashboard"); `dist-lib` committed directly, no more `prepare`-at-install-time step; iframe framing restricted via `vercel.admin.json.example`; verified cross-site iframe sign-in. |
| 0.3.0 | `c4abb0f` | Character Studio actually saves to the database (migration 0003) — it previously only wrote to `localStorage`, so a saved character/name/brand colour/theme/default-language change never reached the live widget; `nexa_widget_bootstrap` now publishes those fields. Admin CSS (`.admin-shell`) now sets its own text/form/link colours and font instead of relying on `body`, so the compiled admin component stays legible when mounted inside a host page that has its own global reset (e.g. Tailwind preflight). |
| 0.4.0 | (pending) | Character Studio now also has controls for launcher position and allowing network-backed voices (both were already wired through to the widget in 0.3.0 but had no admin UI to set them). Fixed a separate gap: the widget's open-panel welcome message read only the embed's static config, never Response Builder's saved greeting — it now does. |

## Testing performed this session

- `tsc --noEmit` — passes, no type errors, after every change.
- `npm run build` (esbuild widget + Vite admin) — builds clean, after every change.
- `node --check` on both output bundles — valid JavaScript syntax.
- **Real-browser interaction testing** (headless Chromium, both a nested
  emulator and a direct `chromium.launch()`): widget open/close on desktop
  and a 390×844 mobile viewport (found and fixed a real bug: the mobile
  full-screen CSS was never actually triggered — fixed); a question
  answered from approved knowledge; a question correctly escalated as
  unanswerable; all 10 characters rendering distinctly in `idle` and
  `celebrating` states; the full admin flow (add knowledge → approve →
  Playground gives a confident, cited answer for the matching question,
  and safely escalates for a loose paraphrase or an unrelated question);
  Phase 2's event-triggered rule, the action confirm/cancel/run flow, and
  that knowledge answering still works alongside both.
- **Security** (`npm run test:security`, 25 tests): a real Postgres 16,
  PostgREST 13 with ES256 signing keys, and the real edge functions in Deno,
  attacked over HTTP on a database that also holds host tables, a host role
  system and Supabase's broad default grants. Covers visitors, host customers,
  host administrators, forged tokens, other tenants, all three roles, flooding,
  internal-address fetching, AI cost abuse, install and rollback. The old
  design was exploited on the same database first, to confirm the problem.
  Also run in headless Chromium: widget answer, webhook action and logging;
  dashboard sign-in, refusal, roles, approval, website import, sign-out.
  Simulated, not real: Supabase's gateway, Auth server, DNS and outside sites.
  Not yet run on a hosted Supabase project.
- **Character redesign**: rendered frames of the states inspected for all 10
  characters at large and avatar size in headless Chromium; live widget run on
  desktop and an iPhone 13 profile (entrance, greeting, reply reactions, exit,
  nothing covering the send button, no running animations under reduced
  motion); voice timing checked with a stubbed `speechSynthesis`. Not run in
  Safari or Firefox, on physical devices, or profiled for CPU use.
- Not yet done: a screen-reader/accessibility pass, and load/performance
  testing. Low risk for this stage but should happen before this is pointed
  at real production traffic.
