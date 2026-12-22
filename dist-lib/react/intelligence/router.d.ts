import { AssistantReply, Locale, NexaConfig } from '../core/types';
import { LocalIntelligenceEngine } from './localEngine';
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
export declare class IntelligenceRouter {
    private local;
    private config;
    constructor(local: LocalIntelligenceEngine, config: Pick<NexaConfig, "intelligenceMode" | "aiProvider" | "tenantId">);
    respond(query: string, locale: Locale, context?: ConversationContext): Promise<AssistantReply>;
}
