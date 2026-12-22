import Fuse from "fuse.js";
import type { AssistantReply, KnowledgeItem, BehaviourRule, Locale } from "../core/types";
import { animationForReplyKind } from "../core/animationEngine";

export interface LocalEngineOptions {
  confidenceThreshold?: number; // below this, we escalate instead of guessing
  fallbackText?: Record<Locale, string>;
  greetingText?: Record<Locale, string>;
  synonyms?: Record<string, string[]>; // e.g. { "hours": ["opening", "open", "schedule"] }
  prohibitedTopics?: string[]; // configured in the admin Response Builder
  prohibitedReply?: Record<Locale, string>;
}

const DEFAULT_FALLBACK: Record<Locale, string> = {
  en: "I'm not sure about that one. I can connect you with a team member, or you can rephrase your question.",
  de: "Das weiß ich leider nicht genau. Ich kann Sie gerne mit einem Teammitglied verbinden, oder Sie formulieren die Frage anders.",
};

const GREETING_PATTERNS = /^(hi|hello|hey|good (morning|afternoon|evening)|hallo|guten (morgen|tag|abend)|servus|moin)\b/i;
const COMPLAINT_PATTERNS = /\b(complain|complaint|angry|unhappy|disappointed|refund|broken|not working|beschwerde|kaputt|enttäuscht|defekt)\b/i;
const THANKS_PATTERNS = /^(thanks|thank you|danke|dankeschön)\b/i;

function normalise(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // strip diacritics for looser matching
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function expandWithSynonyms(query: string, synonyms: Record<string, string[]>): string {
  let expanded = query;
  for (const [canonical, variants] of Object.entries(synonyms)) {
    for (const v of variants) {
      if (expanded.includes(v)) expanded += ` ${canonical}`;
    }
  }
  return expanded;
}

/**
 * Mode A — local intelligence. No external AI call: this is keyword + fuzzy
 * matching over an administrator-approved knowledge base, plus a handful of
 * rule-based conversational reflexes (greeting, thanks, complaint tone).
 * It never invents an answer: below `confidenceThreshold` it escalates.
 */
export class LocalIntelligenceEngine {
  private fuse: Fuse<KnowledgeItem>;
  private items: KnowledgeItem[];
  private rules: BehaviourRule[];
  private opts: Required<Omit<LocalEngineOptions, "synonyms" | "greetingText">> & {
    synonyms: Record<string, string[]>;
    greetingText?: Record<Locale, string>;
  };

  constructor(items: KnowledgeItem[], rules: BehaviourRule[] = [], opts: LocalEngineOptions = {}) {
    this.items = items.filter((i) => i.status === "approved");
    this.rules = rules.filter((r) => r.enabled);
    this.opts = {
      confidenceThreshold: opts.confidenceThreshold ?? 0.45,
      fallbackText: opts.fallbackText ?? DEFAULT_FALLBACK,
      greetingText: opts.greetingText,
      synonyms: opts.synonyms ?? {},
      prohibitedTopics: opts.prohibitedTopics ?? [],
      prohibitedReply: opts.prohibitedReply ?? DEFAULT_FALLBACK,
    };
    this.fuse = new Fuse(this.items, {
      keys: [
        { name: "question", weight: 0.6 },
        { name: "keywords", weight: 0.3 },
        { name: "category", weight: 0.1 },
      ],
      includeScore: true,
      threshold: 0.42, // lower = stricter match
      ignoreLocation: true,
    });
  }

  updateKnowledge(items: KnowledgeItem[]) {
    this.items = items.filter((i) => i.status === "approved");
    this.fuse.setCollection(this.items);
  }

  /** A rule with an "event" trigger, fired directly by the host app (order
   * completed, booking confirmed, etc.) rather than by something the user
   * typed — see Widget.tsx / embed.ts `fireEvent`. Returns null if no rule
   * matches that event name. */
  handleEvent(eventName: string): AssistantReply | null {
    const rule = this.rules.find((r) => r.trigger.kind === "event" && r.trigger.eventName === eventName);
    if (!rule) return null;
    return { text: rule.responseText ?? "", animation: rule.animation, confidence: 1, sourceIds: [] };
  }

  respond(rawQuery: string, locale: Locale = "en", context: { lastQuestion?: string } = {}): AssistantReply {
    const query = normalise(rawQuery);
    const expanded = expandWithSynonyms(query, this.opts.synonyms);

    if (THANKS_PATTERNS.test(rawQuery.trim())) {
      return {
        text: locale === "de" ? "Gern geschehen! Kann ich noch etwas für Sie tun?" : "You're welcome! Anything else I can help with?",
        animation: "happy",
        confidence: 1,
      };
    }

    if (GREETING_PATTERNS.test(rawQuery.trim())) {
      const fallbackGreeting = locale === "de" ? "Hallo! Wie kann ich Ihnen helfen?" : "Hi there! How can I help you today?";
      return {
        text: this.opts.greetingText?.[locale] ?? fallbackGreeting,
        animation: animationForReplyKind("greeting"),
        confidence: 1,
      };
    }

    if (this.opts.prohibitedTopics.some((topic) => query.includes(normalise(topic)))) {
      return {
        text: this.opts.prohibitedReply[locale] ?? this.opts.prohibitedReply.en,
        animation: "apologising",
        confidence: 1,
        escalate: true,
      };
    }

    // Behaviour rules take priority when their keyword trigger matches.
    for (const rule of this.rules) {
      if (rule.trigger.kind === "keyword" && rule.trigger.terms.some((t) => expanded.includes(normalise(t)))) {
        return {
          text: rule.responseText ?? "",
          animation: rule.animation,
          confidence: 0.9,
          sourceIds: [],
        };
      }
    }

    const isComplaint = COMPLAINT_PATTERNS.test(rawQuery);

    const results = this.fuse.search(expanded);
    const best = results[0];
    // Fuse score: 0 = perfect match, 1 = worst. Convert to a 0..1 confidence.
    const confidence = best ? Math.max(0, 1 - (best.score ?? 1)) : 0;

    if (best && confidence >= this.opts.confidenceThreshold) {
      const item = best.item;
      return {
        text: item.answer,
        animation: isComplaint ? "empathy" : animationForReplyKind("answer"),
        confidence,
        sourceIds: [item.id],
      };
    }

    // Lightweight conversation context: a short follow-up ("and on
    // weekends?", "und am wochenende?") often only makes sense combined with
    // the previous question. This is a heuristic retry, not real dialogue
    // state tracking — it only fires when the query alone scored too low
    // and is short enough to plausibly be a fragment.
    const wordCount = query.split(" ").filter(Boolean).length;
    if (context.lastQuestion && wordCount > 0 && wordCount <= 6) {
      const combinedResults = this.fuse.search(normalise(`${context.lastQuestion} ${rawQuery}`));
      const combinedBest = combinedResults[0];
      const combinedConfidence = combinedBest ? Math.max(0, 1 - (combinedBest.score ?? 1)) : 0;
      if (combinedBest && combinedConfidence >= this.opts.confidenceThreshold && combinedConfidence > confidence) {
        return {
          text: combinedBest.item.answer,
          animation: isComplaint ? "empathy" : animationForReplyKind("answer"),
          confidence: combinedConfidence,
          sourceIds: [combinedBest.item.id],
        };
      }
    }

    return {
      text: this.opts.fallbackText[locale] ?? this.opts.fallbackText.en,
      animation: isComplaint ? "apologising" : animationForReplyKind("uncertain"),
      confidence,
      escalate: true,
    };
  }
}
