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
  supabaseUrl?: string;
  supabaseAnonKey?: string;          // omit both to run on localStorage only
  intelligenceMode?: "local" | "self-hosted" | "external"; // "local" always works; the other two route through aiProvider.endpoint (see IntelligenceRouter)
  aiProvider?: { kind: "ollama" | "claude" | "openai" | "gemini" | "custom"; endpoint?: string; model?: string };
  widgetKey?: string;      // per-tenant key, exchanged for a short-lived JWT via authEndpoint — required once migration 0002 is applied
  authEndpoint?: string;   // default `${supabaseUrl}/functions/v1/nexa-auth`
}
```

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

```tsx
import { NexaAssistant, type NexaConfig } from "@topintech/nexa-widget/react";
import { fireNexaEvent } from "@topintech/nexa-widget/react";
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
const result: ActionResult = await executeAction(action, payload);
// navigate → window.location.assign; link → window.open(..., "_blank", "noopener,noreferrer")
// webhook → POST { actionId, tenantId, payload } to action.config.url, returns { ok, message, data }
// form / custom → { ok: false, message: '... needs a per-client adapter that is not implemented yet.' }
```

The widget shows a confirm/cancel bubble before calling this when
`action.requiresConfirmation` is true.

## AI provider adapter (`supabase/functions/nexa-ai-proxy/index.ts`)

A reference backend to point `aiProvider.endpoint` at for Mode B/C. Reads
the tenant's approved knowledge, grounds the model in it, and returns the
same `AssistantReply`-shaped JSON `IntelligenceRouter` expects. Provider
keys (`ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY`) are Supabase
secrets; Ollama needs only `OLLAMA_URL` since it's self-hosted. Deploy with
`supabase functions deploy nexa-ai-proxy`. `IntelligenceRouter` includes
`tenantId` in its request body so this function knows whose knowledge to
read.

## Website ingestion (`supabase/functions/nexa-website-ingest/index.ts`)

```ts
const { text, sourceUrl } = await store.callEdgeFunction<{ text: string; sourceUrl: string }>(
  "nexa-website-ingest",
  { url: "https://example.com/faq" }
);
```

Fetches the URL server-side (avoids the browser's CORS restrictions), strips
`<script>`/`<style>`/comments and tags, decodes entities, and returns the
visible text. No AI processing — extraction only. `NexaStore.callEdgeFunction`
is a small generic helper for calling any deployed edge function under the
current tenant.

## `NexaStore` (`src/intelligence/store.ts`)

Tenant-scoped persistence, Supabase or localStorage depending on whether
`supabaseUrl`/`supabaseAnonKey` were supplied to its constructor. Supabase
columns are snake_case; the store maps them to/from the camelCase types below.

```ts
const store = new NexaStore({ tenantId, supabaseUrl, supabaseAnonKey, widgetKey, authEndpoint });
await store.listKnowledge();
await store.upsertKnowledge([item]);
await store.deleteKnowledge(id);
await store.listRules();
await store.upsertRule(rule);       // rule.trigger: {kind:"intent"|"keyword"|"event", ...}
await store.listActions();
await store.upsertAction(action);
await store.getResponseConfig();
await store.setResponseConfig(config);
await store.logConversationTurn(sessionId, "user" | "assistant", text, meta?);
await store.listConversationTurns(limit?); // newest-first, default limit 500 — backs admin analytics
```

With `widgetKey` set, the store's first Supabase call POSTs
`{tenantId, widgetKey}` to `authEndpoint` and uses the returned JWT for every
subsequent request, so RLS's `nexa_current_tenant()` check passes. Without a
`widgetKey`, it falls back to a bare anon-key client and logs a warning —
only usable before migration 0002 is applied, since that migration removes
the open `using (true)` policies.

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

`AdminApp({ tenantId })` — see `IMPLEMENTATION.md` → "Embedding the admin
dashboard" for mounting it inside an existing app instead of standalone.
