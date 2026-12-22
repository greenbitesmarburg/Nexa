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
export interface NexaStoreConfig extends Pick<NexaConfig, "tenantId" | "supabaseUrl" | "supabaseAnonKey"> {
  /** Per-tenant widget key (see supabase/migrations/0002_tenant_auth.sql). When
   * set together with authEndpoint, the store exchanges it for a short-lived,
   * tenant-scoped JWT instead of using the bare anon key — required once
   * migration 0002's RLS policies are applied, since those reject requests
   * with no `tenant_id` claim. */
  widgetKey?: string;
  /** URL of the deployed nexa-auth edge function. Defaults to
   * `${supabaseUrl}/functions/v1/nexa-auth` when omitted. */
  authEndpoint?: string;
}

export class NexaStore {
  private config: NexaStoreConfig;
  private tenantId: string;
  private localPrefix: string;
  private clientPromise: Promise<SupabaseClient | null> | null = null;

  constructor(config: NexaStoreConfig) {
    this.config = config;
    this.tenantId = config.tenantId;
    this.localPrefix = `nexa:${config.tenantId}:`;
  }

  get isRemote() {
    return !!(this.config.supabaseUrl && this.config.supabaseAnonKey);
  }

  /**
   * Calls a deployed Supabase edge function under this tenant, e.g.
   * `nexa-website-ingest`. Used by admin features that need a server-side
   * step (fetching a URL avoids the browser's cross-origin restrictions;
   * calling an AI provider avoids shipping its key to the browser). Throws
   * if no Supabase project is configured — there's nowhere to deploy an
   * edge function to in local/demo mode.
   */
  async callEdgeFunction<T = unknown>(name: string, body: Record<string, unknown>): Promise<T> {
    if (!this.config.supabaseUrl) {
      throw new Error(`${name} needs a Supabase project configured — not available in local/demo mode.`);
    }
    const res = await fetch(`${this.config.supabaseUrl}/functions/v1/${name}`, {
      method: "POST",
      headers: { "content-type": "application/json", ...(this.config.supabaseAnonKey ? { apikey: this.config.supabaseAnonKey } : {}) },
      body: JSON.stringify({ ...body, tenantId: this.tenantId }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error((data as any)?.error ?? `${name} returned ${res.status}`);
    return data as T;
  }

  /** Lazily builds (and caches) the Supabase client, authenticating via
   * nexa-auth first when a widgetKey is configured. Falls back to a bare
   * anon-key client — with just a console warning — when no widgetKey is
   * set, so Phase 1 deployments that haven't applied migration 0002 (or
   * intentionally kept open policies) keep working unchanged. */
  private async getClient(): Promise<SupabaseClient | null> {
    const { supabaseUrl, supabaseAnonKey, widgetKey } = this.config;
    if (!supabaseUrl || !supabaseAnonKey) return null;
    if (!this.clientPromise) {
      this.clientPromise = (async () => {
        if (!widgetKey) {
          if (typeof console !== "undefined") {
            console.warn(
              "[NEXA] No widgetKey configured — using the bare anon key. " +
                "If migration 0002_tenant_auth.sql is applied, queries will return no rows. " +
                "See IMPLEMENTATION.md > 'Tenant auth (Phase 2)'."
            );
          }
          return createClient(supabaseUrl, supabaseAnonKey);
        }
        const authEndpoint = this.config.authEndpoint ?? `${supabaseUrl}/functions/v1/nexa-auth`;
        const res = await fetch(authEndpoint, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ tenantId: this.tenantId, widgetKey }),
        });
        if (!res.ok) {
          throw new Error(`NEXA tenant auth failed (${res.status}): ${await res.text()}`);
        }
        const { token } = await res.json();
        return createClient(supabaseUrl, supabaseAnonKey, {
          global: { headers: { Authorization: `Bearer ${token}` } },
        });
      })();
    }
    return this.clientPromise;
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
    const client = await this.getClient();
    if (client) {
      const { data, error } = await client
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
    const client = await this.getClient();
    if (client) {
      const rows = items.map(toRowKnowledge);
      const { error } = await client.from("nexa_knowledge_items").upsert(rows);
      if (error) throw error;
      return;
    }
    const existing = this.localGet<KnowledgeItem[]>("knowledge", []);
    const byId = new Map(existing.map((i) => [i.id, i]));
    for (const item of items) byId.set(item.id, item);
    this.localSet("knowledge", Array.from(byId.values()));
  }

  async deleteKnowledge(id: string): Promise<void> {
    const client = await this.getClient();
    if (client) {
      const { error } = await client.from("nexa_knowledge_items").delete().eq("id", id).eq("tenant_id", this.tenantId);
      if (error) throw error;
      return;
    }
    const existing = this.localGet<KnowledgeItem[]>("knowledge", []);
    this.localSet("knowledge", existing.filter((i) => i.id !== id));
  }

  async listRules(): Promise<BehaviourRule[]> {
    const client = await this.getClient();
    if (client) {
      const { data, error } = await client.from("nexa_behaviour_rules").select("*").eq("tenant_id", this.tenantId);
      if (error) throw error;
      return (data ?? []).map(
        (r: any): BehaviourRule => ({
          id: r.id,
          tenantId: r.tenant_id,
          name: r.name,
          trigger: r.trigger,
          responseText: r.response_text ?? undefined,
          animation: r.animation,
          actionId: r.action_id ?? undefined,
          enabled: r.enabled,
        })
      );
    }
    return this.localGet<BehaviourRule[]>("rules", []);
  }

  async upsertRule(rule: BehaviourRule): Promise<void> {
    const client = await this.getClient();
    if (client) {
      const { error } = await client.from("nexa_behaviour_rules").upsert({
        id: rule.id,
        tenant_id: this.tenantId,
        name: rule.name,
        trigger: rule.trigger,
        response_text: rule.responseText,
        animation: rule.animation,
        action_id: rule.actionId,
        enabled: rule.enabled,
      });
      if (error) throw error;
      return;
    }
    const existing = this.localGet<BehaviourRule[]>("rules", []);
    const byId = new Map(existing.map((r) => [r.id, r]));
    byId.set(rule.id, rule);
    this.localSet("rules", Array.from(byId.values()));
  }

  async listActions(): Promise<ActionDefinition[]> {
    const client = await this.getClient();
    if (client) {
      const { data, error } = await client.from("nexa_actions").select("*").eq("tenant_id", this.tenantId);
      if (error) throw error;
      return (data ?? []).map(
        (r: any): ActionDefinition => ({
          id: r.id,
          tenantId: r.tenant_id,
          name: r.name,
          kind: r.kind,
          requiresConfirmation: r.requires_confirmation,
          config: r.config ?? {},
        })
      );
    }
    return this.localGet<ActionDefinition[]>("actions", []);
  }

  async upsertAction(action: ActionDefinition): Promise<void> {
    const client = await this.getClient();
    if (client) {
      const { error } = await client.from("nexa_actions").upsert({
        id: action.id,
        tenant_id: this.tenantId,
        name: action.name,
        kind: action.kind,
        requires_confirmation: action.requiresConfirmation,
        config: action.config,
      });
      if (error) throw error;
      return;
    }
    const existing = this.localGet<ActionDefinition[]>("actions", []);
    const byId = new Map(existing.map((a) => [a.id, a]));
    byId.set(action.id, action);
    this.localSet("actions", Array.from(byId.values()));
  }

  async getResponseConfig(): Promise<ResponseConfig> {
    const client = await this.getClient();
    if (client) {
      const { data, error } = await client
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
    const client = await this.getClient();
    if (client) {
      const { error } = await client.from("nexa_response_config").upsert({ tenant_id: this.tenantId, config });
      if (error) throw error;
      return;
    }
    this.localSet("responseConfig", config);
  }

  async logConversationTurn(sessionId: string, role: "user" | "assistant", text: string, meta?: Record<string, unknown>): Promise<void> {
    const client = await this.getClient();
    if (client) {
      const { error } = await client.from("nexa_conversation_messages").insert({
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

  /**
   * Reads back logged conversation turns for this tenant, newest first,
   * capped at `limit` (default 500 — enough for the admin's analytics and
   * conversation review without pulling an unbounded table). Backs the
   * Overview analytics and Conversation Management list.
   */
  async listConversationTurns(limit = 500): Promise<ConversationTurnRecord[]> {
    const client = await this.getClient();
    if (client) {
      const { data, error } = await client
        .from("nexa_conversation_messages")
        .select("session_id, role, text, meta, created_at")
        .eq("tenant_id", this.tenantId)
        .order("created_at", { ascending: false })
        .limit(limit);
      if (error) throw error;
      return (data ?? []).map((r: any) => ({
        sessionId: r.session_id,
        role: r.role,
        text: r.text,
        meta: r.meta ?? {},
        createdAt: r.created_at,
      }));
    }
    if (typeof localStorage === "undefined") return [];
    const turns: ConversationTurnRecord[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)!;
      const m = key.match(new RegExp(`^${this.localPrefix}conversation:(.+)$`));
      if (!m) continue;
      const sessionId = m[1];
      const raw = JSON.parse(localStorage.getItem(key) || "[]") as any[];
      for (const turn of raw) {
        turns.push({ sessionId, role: turn.role, text: turn.text, meta: turn.meta ?? {}, createdAt: turn.createdAt });
      }
    }
    turns.sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
    return turns.slice(0, limit);
  }
}

export interface ConversationTurnRecord {
  sessionId: string;
  role: "user" | "assistant" | "system";
  text: string;
  meta: Record<string, unknown>;
  createdAt: string;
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
