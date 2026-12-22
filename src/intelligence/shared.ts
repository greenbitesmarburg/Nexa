import type { CharacterId, Locale, NexaConfig } from "../core/types";

// Used by both the public widget store and the admin store. Keep this file
// free of dependencies: it is part of the widget bundle.

export interface ResponseConfig {
  greetings: Record<Locale, string>;
  fallback: Record<Locale, string>;
  prohibitedTopics: string[];
  prohibitedReply: Record<Locale, string>;
  /** Character Studio's settings — optional, and left out of
   * DEFAULT_RESPONSE_CONFIG on purpose: undefined here means "no saved
   * override", so the widget keeps using whatever its own embed
   * script/component config says until an admin actually saves one. */
  character?: CharacterId;
  assistantName?: string;
  brandColor?: string;
  theme?: NexaConfig["theme"];
  defaultLanguage?: Locale;
  position?: NexaConfig["position"];
  allowRemoteVoice?: boolean;
}

export const DEFAULT_RESPONSE_CONFIG: ResponseConfig = {
  greetings: { en: "Hi there! How can I help you today?", de: "Hallo! Wie kann ich Ihnen helfen?" },
  fallback: {
    en: "I'm not sure about that one. I can connect you with a team member, or you can rephrase your question.",
    de: "Das weiß ich leider nicht genau. Ich kann Sie gerne mit einem Teammitglied verbinden.",
  },
  prohibitedTopics: [],
  prohibitedReply: {
    en: "I'm not able to help with that topic here. I can put you in touch with a team member instead.",
    de: "Dazu kann ich hier leider nichts sagen. Gerne verbinde ich Sie mit einem Teammitglied.",
  },
};

/** Demo mode: this browser's localStorage stands in for the database. */
export class LocalData {
  readonly prefix: string;

  constructor(tenantId: string) {
    this.prefix = `nexa:${tenantId}:`;
  }

  get<T>(key: string, fallback: T): T {
    if (typeof localStorage === "undefined") return fallback;
    const raw = localStorage.getItem(this.prefix + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  }

  set<T>(key: string, value: T) {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(this.prefix + key, JSON.stringify(value));
  }
}
