import { AssistantReply, KnowledgeItem, BehaviourRule, Locale } from '../core/types';
export interface LocalEngineOptions {
    confidenceThreshold?: number;
    fallbackText?: Record<Locale, string>;
    greetingText?: Record<Locale, string>;
    synonyms?: Record<string, string[]>;
    prohibitedTopics?: string[];
    prohibitedReply?: Record<Locale, string>;
}
/**
 * Mode A — local intelligence. No external AI call: this is keyword + fuzzy
 * matching over an administrator-approved knowledge base, plus a handful of
 * rule-based conversational reflexes (greeting, thanks, complaint tone).
 * It never invents an answer: below `confidenceThreshold` it escalates.
 */
export declare class LocalIntelligenceEngine {
    private fuse;
    private semantic;
    private items;
    private rules;
    private opts;
    constructor(items: KnowledgeItem[], rules?: BehaviourRule[], opts?: LocalEngineOptions);
    updateKnowledge(items: KnowledgeItem[]): void;
    /** A rule with an "event" trigger, fired directly by the host app (order
     * completed, booking confirmed, etc.) rather than by something the user
     * typed — see Widget.tsx / embed.ts `fireEvent`. Returns null if no rule
     * matches that event name. */
    handleEvent(eventName: string): AssistantReply | null;
    /**
     * Ranks every approved item by the better of its Fuse fuzzy-match score
     * and its lexical-semantic (TF-IDF cosine) score, so a paraphrase that
     * fuzzy-matching alone scores too low on can still surface through shared
     * distinctive words. Returns the single best item and its confidence.
     */
    private bestMatch;
    respond(rawQuery: string, locale?: Locale, context?: {
        lastQuestion?: string;
    }): AssistantReply;
}
