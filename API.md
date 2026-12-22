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
  intelligenceMode?: "local" | "self-hosted" | "external"; // only "local" is implemented
  aiProvider?: { kind: "ollama" | "claude" | "openai" | "gemini" | "custom"; endpoint?: string; model?: string };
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
```

## React entry (`src/widget/react.tsx`)

```tsx
import { NexaAssistant, type NexaConfig } from "@topintech/nexa-widget/react";
<NexaAssistant config={config} />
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

## `NexaStore` (`src/intelligence/store.ts`)

Tenant-scoped persistence, Supabase or localStorage depending on whether
`supabaseUrl`/`supabaseAnonKey` were supplied to its constructor.

```ts
const store = new NexaStore({ tenantId, supabaseUrl, supabaseAnonKey });
await store.listKnowledge();
await store.upsertKnowledge([item]);
await store.deleteKnowledge(id);
await store.listRules();
await store.upsertRule(rule);
await store.listActions();
await store.getResponseConfig();
await store.setResponseConfig(config);
await store.logConversationTurn(sessionId, "user" | "assistant", text, meta?);
```

## Knowledge parsers (`src/intelligence/knowledge.ts`)

```ts
draftKnowledgeItem(tenantId, question, answer, sourceType, sourceRef?, category?) // always status: "pending"
parseTextOrMarkdown(tenantId, raw, "text" | "markdown", sourceRef?)
parseJson(tenantId, raw, sourceRef?)        // expects [{question, answer, category?}]
parseCsv(tenantId, raw, sourceRef?)         // expects question,answer[,category] columns
parseKnowledgeFile(tenantId, filename, raw) // dispatches by extension; throws on PDF/DOCX/image/audio/video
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
