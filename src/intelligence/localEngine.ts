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

// Bilingual stopwords: common connective words that carry little meaning on
// their own (English + German). Kept short and bilingual on purpose — this
// is not a full linguistic stopword list, just enough to stop "do you do X"
// vs "do you offer X" from diluting the words that actually distinguish one
// knowledge item from another.
const STOPWORDS = new Set([
  "the", "a", "an", "is", "are", "do", "does", "did", "you", "your", "i", "we",
  "to", "of", "for", "on", "in", "at", "it", "this", "that", "can", "could",
  "have", "has", "and", "or", "please", "me", "my", "what", "how",
  "der", "die", "das", "ein", "eine", "ist", "sind", "sie", "ihr", "ihre",
  "zu", "von", "für", "auf", "in", "es", "und", "oder", "bitte", "mir",
  "mein", "was", "wie", "können", "haben", "kann", "machen", "machst",
]);

function tokenize(text: string): string[] {
  return normalise(text)
    .split(" ")
    .filter((w) => w.length > 1 && !STOPWORDS.has(w));
}

/**
 * A lightweight local "semantic" layer: IDF-weighted bag-of-words cosine
 * similarity over the knowledge base, with bilingual stopwords removed.
 * This is classic information-retrieval statistics, not a deep-learning
 * embedding model — it catches paraphrases that still share distinctive
 * words ("do you do gift wrapping" vs "do you offer gift wrapping
 * services") because common connective words are downweighted and rare,
 * topic-carrying words dominate the similarity score. It will not catch a
 * paraphrase with no shared vocabulary at all ("gift wrapping" vs "present
 * packaging") — that still needs an admin-configured synonym, or an actual
 * embedding model, which is out of scope for a dependency-free local mode.
 */
class LexicalSemanticIndex {
  private idf = new Map<string, number>();
  private vectors = new Map<string, Map<string, number>>(); // item id -> normalised tf-idf vector

  constructor(items: KnowledgeItem[]) {
    this.rebuild(items);
  }

  rebuild(items: KnowledgeItem[]) {
    this.idf.clear();
    this.vectors.clear();
    const df = new Map<string, number>();
    const itemTokens = items.map((item) => ({
      item,
      tokens: tokenize([item.question, ...(item.keywords ?? []), item.category ?? ""].join(" ")),
    }));
    for (const { tokens } of itemTokens) {
      for (const token of new Set(tokens)) {
        df.set(token, (df.get(token) ?? 0) + 1);
      }
    }
    const n = items.length;
    for (const [token, count] of df) {
      this.idf.set(token, Math.log((n + 1) / (count + 1)) + 1);
    }
    for (const { item, tokens } of itemTokens) {
      this.vectors.set(item.id, this.vectorFor(tokens));
    }
  }

  private vectorFor(tokens: string[]): Map<string, number> {
    const tf = new Map<string, number>();
    for (const token of tokens) tf.set(token, (tf.get(token) ?? 0) + 1);
    const vec = new Map<string, number>();
    for (const [token, count] of tf) {
      const idf = this.idf.get(token) ?? Math.log((this.vectors.size || 1) + 1) + 1; // unseen token: treat as maximally rare
      vec.set(token, count * idf);
    }
    const norm = Math.sqrt([...vec.values()].reduce((sum, v) => sum + v * v, 0)) || 1;
    for (const [token, v] of vec) vec.set(token, v / norm);
    return vec;
  }

  /** Cosine similarity of the query against every item, as a Map of item id -> 0..1 score. */
  scoreAll(query: string, items: KnowledgeItem[]): Map<string, number> {
    const queryVec = this.vectorFor(tokenize(query));
    const scores = new Map<string, number>();
    for (const item of items) {
      const itemVec = this.vectors.get(item.id);
      if (!itemVec) continue;
      let dot = 0;
      for (const [token, w] of queryVec) {
        const itemW = itemVec.get(token);
        if (itemW) dot += w * itemW;
      }
      scores.set(item.id, Math.max(0, Math.min(1, dot)));
    }
    return scores;
  }
}

/**
 * Mode A — local intelligence. No external AI call: this is keyword + fuzzy
 * matching over an administrator-approved knowledge base, plus a handful of
 * rule-based conversational reflexes (greeting, thanks, complaint tone).
 * It never invents an answer: below `confidenceThreshold` it escalates.
 */
export class LocalIntelligenceEngine {
  private fuse: Fuse<KnowledgeItem>;
  private semantic: LexicalSemanticIndex;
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
    this.semantic = new LexicalSemanticIndex(this.items);
  }

  updateKnowledge(items: KnowledgeItem[]) {
    this.items = items.filter((i) => i.status === "approved");
    this.fuse.setCollection(this.items);
    this.semantic.rebuild(this.items);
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

  /**
   * Ranks every approved item by the better of its Fuse fuzzy-match score
   * and its lexical-semantic (TF-IDF cosine) score, so a paraphrase that
   * fuzzy-matching alone scores too low on can still surface through shared
   * distinctive words. Returns the single best item and its confidence.
   */
  private bestMatch(expandedQuery: string): { item: KnowledgeItem | null; confidence: number } {
    const fuseResults = this.fuse.search(expandedQuery);
    const fuseScores = new Map(fuseResults.map((r) => [r.item.id, Math.max(0, 1 - (r.score ?? 1))]));
    const semanticScores = this.semantic.scoreAll(expandedQuery, this.items);

    let best: KnowledgeItem | null = null;
    let bestScore = 0;
    for (const item of this.items) {
      const score = Math.max(fuseScores.get(item.id) ?? 0, semanticScores.get(item.id) ?? 0);
      if (score > bestScore) {
        bestScore = score;
        best = item;
      }
    }
    return { item: best, confidence: bestScore };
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

    const { item: bestItem, confidence } = this.bestMatch(expanded);

    if (bestItem && confidence >= this.opts.confidenceThreshold) {
      return {
        text: bestItem.answer,
        animation: isComplaint ? "empathy" : animationForReplyKind("answer"),
        confidence,
        sourceIds: [bestItem.id],
      };
    }

    // Lightweight conversation context: a short follow-up ("and on
    // weekends?", "und am wochenende?") often only makes sense combined with
    // the previous question. This is a heuristic retry, not real dialogue
    // state tracking — it only fires when the query alone scored too low
    // and is short enough to plausibly be a fragment.
    const wordCount = query.split(" ").filter(Boolean).length;
    if (context.lastQuestion && wordCount > 0 && wordCount <= 6) {
      const combined = this.bestMatch(normalise(`${context.lastQuestion} ${rawQuery}`));
      if (combined.item && combined.confidence >= this.opts.confidenceThreshold && combined.confidence > confidence) {
        return {
          text: combined.item.answer,
          animation: isComplaint ? "empathy" : animationForReplyKind("answer"),
          confidence: combined.confidence,
          sourceIds: [combined.item.id],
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
