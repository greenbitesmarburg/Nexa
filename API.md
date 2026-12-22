# API.md

Reference for the types and functions a host application or another
developer actually calls. Source of truth is `src/core/types.ts` — this file
explains how to use them.

## `NexaConfig`

Passed to both integration entry points (`<script data-*>` attributes or the
React `config` prop).

```ts
interface NexaConfig {
  tenantId: string;                 // required — scopes all data
  character: CharacterId;           // "alex" | "emma" | ... see CHARACTERS.md
  assistantName?: string;           // overrides the character's default display name
  languages: Locale[];              // e.g. ["en", "de"]
  defaultLanguage: Locale;
  theme: "light" | "dark" | "auto";
  brandColor?: string;               // CSS colour, drives --nexa-brand-color
  position: "bottom-right" | "bottom-left";
  greeting?: Record<Locale, string>;
  suggestedQuestions?: Record<Locale, string[]>;
  reducedMotion?: "auto" | "always" | "never"; // default "auto" (follows OS)
  allowRemoteVoice?: boolean;        // default false (privacy) — see "Voice output" below
  supabaseUrl?: string;
  supabaseAnonKey?: string;          // the publishable key; omit both to run on localStorage only
  intelligenceMode?: "local" | "self-hosted" | "external"; // "local" always works; the other two route through aiProvider.endpoint (see IntelligenceRouter)
  aiProvider?: { kind: "ollama" | "claude" | "openai" | "gemini" | "custom"; endpoint?: string; model?: string };
}
```

## Voice output

Spoken replies use the browser's own Web Speech API (`speechSynthesis`), muted
by default. Rather than let the browser/OS pick an arbitrary voice for the
language (often a compact, robotic-sounding one), the widget picks the best
voice the visitor's browser already has: any voice a vendor tags
enhanced/neural/natural/premium, else any other on-device voice for that
language. **By default it only ever considers on-device voices** — some
browsers (Chrome) also list network-backed voices for the same language (e.g.
"Google ...", `localService: false`), which usually sound more natural still,
but using one sends the visitor's spoken reply text to that voice provider's
servers to synthesise. Set `allowRemoteVoice: true` to let the widget pick one
of those when it's the best match, as an explicit, informed choice by whoever
configures the tenant — never assumed by the widget itself. No visitor text is
sent anywhere for speech output unless this is turned on.

## Single-script entry (`src/widget/embed.ts` → `dist/nexa-widget.js`)

```html
<script src=".../nexa-widget.js" data-tenant="acme" data-character="emma" ...></script>
```

`data-*` attributes map 1:1 to `NexaConfig` fields in kebab-case
(`data-supabase-url` → `supabaseUrl`, `data-default-language` → `defaultLanguage`).

Programmatic control, if you need it instead of (or after) the auto-init:

```js
window.NexaWidget.init({ tenantId: "acme", character: "emma", ... });
window.NexaWidget.destroy();
window.NexaWidget.fireEvent("acme", "order_completed"); // trigger an event-kind behaviour rule
```

## React entry (`src/widget/react.tsx`)

Compiled component — installs with no bundler configuration in any React
18 or 19 / Next.js project; see IMPLEMENTATION.md "Embedding the admin
dashboard" for the same pattern applied to `AdminApp`.

```tsx
import { NexaAssistant, type NexaConfig } from "@topintech/nexa-widget/react";
import { fireNexaEvent } from "@topintech/nexa-widget/react";
import "@topintech/nexa-widget/react/style.css";
<NexaAssistant config={config} />
fireNexaEvent("acme", "order_completed");
```

Unmount by removing the component — it cleans up its own `AnimationEngine`
subscriptions on unmount.

## `LocalIntelligenceEngine` (`src/intelligence/localEngine.ts`)

```ts
const engine = new LocalIntelligenceEngine(knowledgeItems, behaviourRules, {
  confidenceThreshold: 0.45,       // 0..1, below this → fallback + escalate:true
  fallbackText: { en: "...", de: "..." },
  greetingText: { en: "...", de: "..." },
  synonyms: { hours: ["opening", "open", "schedule"] },
  prohibitedTopics: ["medical diagnosis"],
  prohibitedReply: { en: "...", de: "..." },
});

const reply: AssistantReply = engine.respond("What are your opening hours?", "en");
// { text, animation, confidence, sourceIds?, escalate? }
```

`updateKnowledge(items)` swaps the indexed knowledge without re-creating the
engine (used after an admin publishes changes).

`handleEvent(eventName)` looks up a rule with `trigger: {kind:"event", eventName}`
and returns its reply, or `null` if no such rule exists — this is what
`fireEvent`/`fireNexaEvent` drives.

`respond(query, locale, context?)`'s third argument accepts
`{ lastQuestion?: string }`: when the query is short (≤6 words) and scores
below the confidence threshold, it retries against `${lastQuestion} ${query}`
and uses that result if it scores higher. This is a heuristic retry for
follow-up questions, not real dialogue-state tracking.

## `IntelligenceRouter` (`src/intelligence/router.ts`)

Routes between the local engine (Mode A) and a host-configured backend
(Mode B/C). It never calls Ollama/Claude/OpenAI/Gemini directly — that would
require shipping a provider API key to the browser. Point `aiProvider.endpoint`
at your own backend, which holds the key and proxies the call.

```ts
const router = new IntelligenceRouter(localEngine, config.aiProvider, config.intelligenceMode);
const reply = await router.respond(query, locale, { lastQuestion });
// POSTs { message, locale, context, provider } to aiProvider.endpoint with an 8s timeout;
// falls back to the local engine (with a console.warn) on any failure or malformed response.
```

## `executeAction` (`src/intelligence/actions.ts`)

```ts
const result: ActionResult = await executeAction(action, payload, runWebhook?);
// navigate → window.location.assign; link → window.open(..., "_blank", "noopener,noreferrer")
// navigate/link accept http(s), mailto, tel and relative addresses only
// webhook → runWebhook(action, payload); posts directly to config.url only in local/demo mode
// form / custom → { ok: false, message: '... needs a per-client adapter that is not implemented yet.' }
```

The widget shows a confirm/cancel bubble before calling this when
`action.requiresConfirmation` is true.

## Edge functions (`supabase/functions/`)

Deploy each with `--no-verify-jwt`: they check their own callers, because the
platform's built-in check only understands the legacy keys. Supabase supplies the
URL and secret key; there is nothing to configure except AI provider keys.

| Function | Who may call | Does |
|---|---|---|
| `nexa-action` | Visitors, rate-limited | Runs a saved `webhook` action. `{ tenantId, actionId, payload?, confirmed }` → `{ ok: true }`. The address and the webhook's reply never reach the browser. |
| `nexa-ai-proxy` | Visitors, rate-limited | Point `aiProvider.endpoint` here for Mode B/C. Provider, model and daily limit come from `nexa_tenants` (`ai_provider`, `ai_model`, `ai_daily_limit`), not from the request; off until `ai_provider` is set. Keys: `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY` or `OLLAMA_URL`. |
| `nexa-website-ingest` | Signed-in editors and admins | `{ tenantId, url }` → `{ text, sourceUrl }`. Text extraction only. Refuses private and internal addresses. |

## `WidgetStore` (`src/intelligence/widgetStore.ts`)

What the public widget uses. It calls two database functions with the
publishable key and no user token.

```ts
const store = new WidgetStore({ tenantId, supabaseUrl, supabaseAnonKey });
await store.load();                       // { knowledge, rules, actions, responseConfig }, published content only
await store.logTurn("user" | "assistant", text, { confidence, escalate });
await store.runWebhook(action, payload);  // through nexa-action
```

## `NexaStore` (`src/intelligence/store.ts`)

Admin dashboard only. Tenant-scoped persistence, Supabase or localStorage depending on whether
`supabaseUrl`/`supabaseAnonKey` were supplied to its constructor. Supabase
columns are snake_case; the store maps them to/from the camelCase types below.

```ts
const store = new NexaStore({ tenantId, supabaseUrl, supabaseAnonKey }); // or { tenantId, client }
await store.getRole();              // "viewer" | "editor" | "admin" | null
await store.listKnowledge();
await store.upsertKnowledge([item]);
await store.deleteKnowledge(id);
await store.listRules();
await store.upsertRule(rule);       // rule.trigger: {kind:"intent"|"keyword"|"event", ...}
await store.listActions();
await store.upsertAction(action);
await store.getResponseConfig();
await store.setResponseConfig(config);
await store.listConversationTurns(limit?); // newest-first, default limit 500 — backs admin analytics
```

Requests run as the signed-in Supabase user; without a `nexa_admins` row for the
tenant they return nothing.

## Knowledge parsers (`src/intelligence/knowledge.ts`)

```ts
draftKnowledgeItem(tenantId, question, answer, sourceType, sourceRef?, category?) // always status: "pending"
parseTextOrMarkdown(tenantId, raw, "text" | "markdown", sourceRef?)
parseJson(tenantId, raw, sourceRef?)        // expects [{question, answer, category?}]
parseCsv(tenantId, raw, sourceRef?)         // expects question,answer[,category] columns
parseKnowledgeFile(tenantId, filename, raw) // dispatches .txt/.md/.json/.csv by extension
draftKnowledgeItemFromDocument(tenantId, filename, text, "pdf" | "docx" | "website")
// one pending item per file/page — see IMPLEMENTATION.md for why PDF/DOCX/
// website aren't auto-split into separate Q&A pairs
```

## File text extraction (`src/intelligence/fileExtract.ts`)

```ts
extractTextFromFile(file: File): Promise<string> // dispatches by extension
extractPdfText(file: File): Promise<string>      // pdfjs-dist; throws if no text layer (scanned PDF)
extractDocxText(file: File): Promise<string>     // mammoth
extractImageOcrText(file: File, locale?: "en" | "de"): Promise<string> // Tesseract.js, admin-only, all assets bundled locally
extractAudioVideoText(file: File, locale?: "en" | "de"): Promise<string> // local Whisper (onnxruntime-web/WASM), admin-only, all assets bundled locally
extractXlsxRows(file: File): Promise<unknown[][]> // read-excel-file; use parseXlsxRows (knowledge.ts) to turn into items
```

## `AnimationEngine` (`src/core/animationEngine.ts`)

```ts
const engine = new AnimationEngine({ reducedMotion: false });
const unsubscribe = engine.subscribe((state: AnimationState) => { /* re-render */ });
engine.transition("celebrating", 1600); // optional auto-return-to-idle after 1600ms
engine.getState();
engine.stop(); // clears timers/listeners
```

## `AssistantReply` shape

```ts
interface AssistantReply {
  text: string;
  animation: AnimationState;
  confidence: number;          // 0..1
  quickActions?: QuickAction[];
  cards?: ResponseCard[];
  sourceIds?: string[];        // which knowledge item(s) grounded this answer
  escalate?: boolean;          // true = confidence below threshold, offer human handover
}
```

## Admin dashboard

`AdminApp({ tenantId, supabase? })` — see `IMPLEMENTATION.md` → "Embedding the admin
dashboard" for mounting it inside an existing app instead of standalone.
