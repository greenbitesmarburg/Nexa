// Shared types for NEXA — widget, intelligence engine and admin dashboard all import from here.

export type AnimationState =
  | "entering"
  | "idle"
  | "greeting"
  | "listening"
  | "thinking"
  | "speaking"
  | "gesture"
  | "happy"
  | "empathy"
  | "uncertain"
  | "apologising"
  | "celebrating"
  | "loading"
  | "searching"
  | "recommending"
  | "success"
  | "exiting";

export type CharacterId =
  | "alex"
  | "emma"
  | "sophia"
  | "leo"
  | "mia"
  | "nova"
  | "orbit"
  | "pixel"
  | "echo"
  | "lumi";

export interface CharacterPalette {
  primary: string;
  secondary: string;
  accent: string;
  skin?: string;
  glow?: string;
  /** Hair or fur; falls back to the artwork default. */
  hair?: string;
  /** Colour of thought bubbles, spinners and similar cues; defaults to primary. */
  cue?: string;
}

export interface CharacterDefinition {
  id: CharacterId;
  name: string;
  role: string;
  personality: string;
  style: "human" | "robot" | "floating" | "fictional-tech" | "humanoid" | "creature";
  palette: CharacterPalette;
  defaultTone: "formal" | "friendly" | "energetic" | "calm" | "playful" | "futuristic";
  voiceHint: string; // describes the intended TTS voice character; actual voice wired by host app
}

export type Locale = "en" | "de" | string;

export interface QuickAction {
  id: string;
  label: Record<Locale, string>;
  actionId?: string; // references an ActionDefinition
  payload?: Record<string, unknown>;
}

export interface ResponseCard {
  title: string;
  description?: string;
  imageUrl?: string;
  url?: string;
  ctaLabel?: string;
}

export interface AssistantReply {
  text: string;
  animation: AnimationState;
  confidence: number;
  quickActions?: QuickAction[];
  cards?: ResponseCard[];
  sourceIds?: string[]; // knowledge item ids used to ground the answer
  escalate?: boolean; // true when confidence is below threshold and no good match was found
}

export interface ConversationMessage {
  id: string;
  role: "user" | "assistant" | "system";
  text: string;
  createdAt: string;
  reply?: AssistantReply;
}

export interface NexaConfig {
  tenantId: string;
  character: CharacterId;
  assistantName?: string;
  languages: Locale[];
  defaultLanguage: Locale;
  theme: "light" | "dark" | "auto";
  brandColor?: string;
  position: "bottom-right" | "bottom-left";
  greeting?: Record<Locale, string>;
  suggestedQuestions?: Record<Locale, string[]>;
  reducedMotion?: "auto" | "always" | "never";
  /** Spoken replies (Web Speech API) by default only use an on-device
   * voice, so visitor text never leaves their browser. Some browsers
   * (Chrome) also offer network voices (e.g. "Google ...") that sound
   * more natural but send the text to that voice provider's servers to
   * synthesise it — set true to allow picking one of those when it's the
   * best match for the language. Off by default for privacy; turning it
   * on is a tenant/admin choice, not something the widget assumes. */
  allowRemoteVoice?: boolean;
  /** Shows a one-line notice above the input bar that messages are saved.
   * On by default whenever conversations are logged (supabaseUrl set) since
   * there's no consent flow yet; set false once one exists, or if the host
   * app shows its own notice elsewhere. */
  showPrivacyNotice?: boolean;
  supabaseUrl?: string;
  /** The project's publishable key (sb_publishable_...). Safe in public code.
   * A legacy anon key also works until Supabase retires them at the end of 2026. */
  supabaseAnonKey?: string;
  // Intelligence mode. "local" needs no external AI service and is the default.
  intelligenceMode?: "local" | "self-hosted" | "external";
  aiProvider?: {
    kind: "ollama" | "claude" | "openai" | "gemini" | "custom";
    endpoint?: string;
    model?: string;
    // API keys are never placed in client config; the host app proxies calls server-side.
  };
}

// --- Knowledge base ---

export type KnowledgeSourceType =
  | "manual"
  | "text"
  | "markdown"
  | "json"
  | "csv"
  | "xlsx"
  | "pdf"
  | "docx"
  | "image-ocr"
  | "audio-transcript"
  | "video-transcript"
  | "website";

export type KnowledgeStatus = "pending" | "approved" | "rejected";

export interface KnowledgeItem {
  id: string;
  tenantId: string;
  question: string;
  answer: string;
  keywords: string[];
  category?: string;
  sourceType: KnowledgeSourceType;
  sourceRef?: string; // filename, URL, etc.
  status: KnowledgeStatus;
  version: number;
  createdAt: string;
  updatedAt: string;
}

// --- Behaviour rules ---

export type RuleTrigger =
  | { kind: "intent"; intentId: string }
  | { kind: "keyword"; terms: string[] }
  | { kind: "event"; eventName: string }; // e.g. "order_completed"

export interface BehaviourRule {
  id: string;
  tenantId: string;
  name: string;
  trigger: RuleTrigger;
  responseText?: string;
  animation: AnimationState;
  actionId?: string;
  enabled: boolean;
}

// --- Actions ---

export interface ActionDefinition {
  id: string;
  tenantId: string;
  /** Per-locale chip label, same shape as QuickAction.label — see
   * supabase/migrations/0003_localized_action_names.sql. */
  name: Record<Locale, string>;
  kind: "navigate" | "link" | "form" | "webhook" | "custom";
  requiresConfirmation: boolean;
  config: Record<string, unknown>;
}

export interface ActionResult {
  ok: boolean;
  message: string;
  data?: Record<string, unknown>;
}
