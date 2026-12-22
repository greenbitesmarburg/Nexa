import { createClient, SupabaseClient } from "@supabase/supabase-js";
import type { ActionDefinition, BehaviourRule, KnowledgeItem, Locale, NexaConfig } from "../core/types";

export interface ResponseConfig {
  greetings: Record<Locale, string>;
  fallback: Record<Locale, string>;
  prohibitedTopics: string[];
  prohibitedReply: Record<Locale, string>;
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

/**
 * Tenant-scoped data access. Every query is filtered by tenantId so one
 * client's knowledge, rules and conversations can never leak into another's
 * — this is the whole of NEXA's tenant isolation at the data layer; see
 * supabase/migrations/0001_init.sql for the matching row-level-security
 * policies, which are the actual enforcement boundary, not this filter alone.
 *
 * Falls back to localStorage when no Supabase project is configured, so the
 * widget and admin dashboard both run standalone for local development/demo.
 */
export class NexaStore {
  private supabase: SupabaseClient | null = null;
  private tenantId: string;
  private localPrefix: string;

  constructor(config: Pick<NexaConfig, "tenantId" | "supabaseUrl" | "supabaseAnonKey">) {
    this.tenantId = config.tenantId;
    this.localPrefix = `nexa:${config.tenantId}:`;
    if (config.supabaseUrl && config.supabaseAnonKey) {
      this.supabase = createClient(config.supabaseUrl, config.supabaseAnonKey);
    }
  }

  get isRemote() {
    return this.supabase !== null;
  }

  private localGet<T>(key: string, fallback: T): T {
    if (typeof localStorage === "undefined") return fallback;
    const raw = localStorage.getItem(this.localPrefix + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  }

  private localSet<T>(key: string, value: T) {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(this.localPrefix + key, JSON.stringify(value));
  }

  async listKnowledge(): Promise<KnowledgeItem[]> {
    if (this.supabase) {
      const { data, error } = await this.supabase
        .from("nexa_knowledge_items")
        .select("*")
        .eq("tenant_id", this.tenantId)
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return (data ?? []).map(fromRowKnowledge);
    }
    return this.localGet<KnowledgeItem[]>("knowledge", []);
  }

  async upsertKnowledge(items: KnowledgeItem[]): Promise<void> {
    if (this.supabase) {
      const rows = items.map(toRowKnowledge);
      const { error } = await this.supabase.from("nexa_knowledge_items").upsert(rows);
      if (error) throw error;
      return;
    }
    const existing = this.localGet<KnowledgeItem[]>("knowledge", []);
    const byId = new Map(existing.map((i) => [i.id, i]));
    for (const item of items) byId.set(item.id, item);
    this.localSet("knowledge", Array.from(byId.values()));
  }

  async deleteKnowledge(id: string): Promise<void> {
    if (this.supabase) {
      const { error } = await this.supabase.from("nexa_knowledge_items").delete().eq("id", id).eq("tenant_id", this.tenantId);
      if (error) throw error;
      return;
    }
    const existing = this.localGet<KnowledgeItem[]>("knowledge", []);
    this.localSet("knowledge", existing.filter((i) => i.id !== id));
  }

  async listRules(): Promise<BehaviourRule[]> {
    if (this.supabase) {
      const { data, error } = await this.supabase.from("nexa_behaviour_rules").select("*").eq("tenant_id", this.tenantId);
      if (error) throw error;
      return (data ?? []) as BehaviourRule[];
    }
    return this.localGet<BehaviourRule[]>("rules", []);
  }

  async upsertRule(rule: BehaviourRule): Promise<void> {
    if (this.supabase) {
      const { error } = await this.supabase.from("nexa_behaviour_rules").upsert({ ...rule, tenant_id: this.tenantId });
      if (error) throw error;
      return;
    }
    const existing = this.localGet<BehaviourRule[]>("rules", []);
    const byId = new Map(existing.map((r) => [r.id, r]));
    byId.set(rule.id, rule);
    this.localSet("rules", Array.from(byId.values()));
  }

  async listActions(): Promise<ActionDefinition[]> {
    if (this.supabase) {
      const { data, error } = await this.supabase.from("nexa_actions").select("*").eq("tenant_id", this.tenantId);
      if (error) throw error;
      return (data ?? []) as ActionDefinition[];
    }
    return this.localGet<ActionDefinition[]>("actions", []);
  }

  async getResponseConfig(): Promise<ResponseConfig> {
    if (this.supabase) {
      const { data, error } = await this.supabase
        .from("nexa_response_config")
        .select("config")
        .eq("tenant_id", this.tenantId)
        .maybeSingle();
      if (error) throw error;
      return { ...DEFAULT_RESPONSE_CONFIG, ...(data?.config ?? {}) };
    }
    return this.localGet<ResponseConfig>("responseConfig", DEFAULT_RESPONSE_CONFIG);
  }

  async setResponseConfig(config: ResponseConfig): Promise<void> {
    if (this.supabase) {
      const { error } = await this.supabase.from("nexa_response_config").upsert({ tenant_id: this.tenantId, config });
      if (error) throw error;
      return;
    }
    this.localSet("responseConfig", config);
  }

  async logConversationTurn(sessionId: string, role: "user" | "assistant", text: string, meta?: Record<string, unknown>): Promise<void> {
    if (this.supabase) {
      const { error } = await this.supabase.from("nexa_conversation_messages").insert({
        tenant_id: this.tenantId,
        session_id: sessionId,
        role,
        text,
        meta: meta ?? {},
      });
      if (error) throw error;
      return;
    }
    const key = `conversation:${sessionId}`;
    const existing = this.localGet<any[]>(key, []);
    existing.push({ role, text, meta, createdAt: new Date().toISOString() });
    this.localSet(key, existing);
  }
}

function toRowKnowledge(i: KnowledgeItem) {
  return {
    id: i.id,
    tenant_id: i.tenantId,
    question: i.question,
    answer: i.answer,
    keywords: i.keywords,
    category: i.category,
    source_type: i.sourceType,
    source_ref: i.sourceRef,
    status: i.status,
    version: i.version,
    created_at: i.createdAt,
    updated_at: i.updatedAt,
  };
}

function fromRowKnowledge(r: any): KnowledgeItem {
  return {
    id: r.id,
    tenantId: r.tenant_id,
    question: r.question,
    answer: r.answer,
    keywords: r.keywords ?? [],
    category: r.category ?? undefined,
    sourceType: r.source_type,
    sourceRef: r.source_ref ?? undefined,
    status: r.status,
    version: r.version,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}
