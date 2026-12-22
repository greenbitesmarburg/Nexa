import type { AssistantReply, Locale, NexaConfig } from "../core/types";
import { LocalIntelligenceEngine } from "./localEngine";

export interface ConversationContext {
  lastQuestion?: string;
  lastSourceIds?: string[];
}

/**
 * Picks the intelligence mode. Mode A (local) is always available and is
 * also the fallback for B/C: if the host's configured endpoint is
 * unreachable or returns something that doesn't look like an AssistantReply,
 * this falls back to the local engine rather than showing a broken reply —
 * the assistant must still answer from the approved knowledge base even if
 * the richer provider is down.
 *
 * Mode B (self-hosted/Ollama) and Mode C (external AI) are NOT implemented
 * as direct provider calls here — a browser bundle must never hold a
 * provider API key. Instead, `aiProvider.endpoint` is a URL on the HOST'S
 * OWN backend; that backend talks to Ollama/Claude/OpenAI/Gemini itself
 * (with the knowledge base and behaviour rules it reads from Supabase) and
 * returns a plain `{ text, animation, confidence, ... }` JSON body shaped
 * like AssistantReply. This file only does the routing + fallback.
 */
export class IntelligenceRouter {
  constructor(
    private local: LocalIntelligenceEngine,
    private config: Pick<NexaConfig, "intelligenceMode" | "aiProvider" | "tenantId">
  ) {}

  async respond(query: string, locale: Locale, context: ConversationContext = {}): Promise<AssistantReply> {
    const mode = this.config.intelligenceMode ?? "local";
    const endpoint = this.config.aiProvider?.endpoint;

    if (mode === "local" || !endpoint) {
      return this.local.respond(query, locale, context);
    }

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message: query, locale, context, provider: this.config.aiProvider, tenantId: this.config.tenantId }),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error(`Provider endpoint returned ${res.status}`);
      const data = await res.json();
      if (typeof data?.text !== "string" || typeof data?.animation !== "string") {
        throw new Error("Provider endpoint response did not match the AssistantReply shape");
      }
      return data as AssistantReply;
    } catch (e) {
      if (typeof console !== "undefined") {
        console.warn(`[NEXA] ${mode} provider failed, falling back to local engine:`, e);
      }
      return this.local.respond(query, locale, context);
    }
  }
}
