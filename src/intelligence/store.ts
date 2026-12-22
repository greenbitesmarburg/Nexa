import { createClient, SupabaseClient } from "@supabase/supabase-js";
import type { ActionDefinition, BehaviourRule, KnowledgeItem, NexaConfig } from "../core/types";
import { DEFAULT_RESPONSE_CONFIG, LocalData, type ResponseConfig } from "./shared";

export { DEFAULT_RESPONSE_CONFIG, type ResponseConfig } from "./shared";

export type AdminRole = "viewer" | "editor" | "admin";

/**
 * Data access for the ADMIN dashboard. Requests run as the signed-in Supabase
 * user, and the row-level-security policies in
 * supabase/migrations/0001_init.sql decide what that user may do; the tenant
 * filters here are a second layer, not the protection itself. The public
 * widget uses WidgetStore instead and must not import this file.
 *
 * Falls back to localStorage when no Supabase project is configured, so the
 * dashboard runs standalone for local development and demos.
 */
export interface NexaStoreConfig extends Pick<NexaConfig, "tenantId" | "supabaseUrl" | "supabaseAnonKey"> {
  /** The host app's own Supabase client, when the dashboard is embedded in an
   * app where the administrator is already signed in. */
  client?: SupabaseClient;
}

export class NexaStore {
  /** Null in local/demo mode. */
  readonly client: SupabaseClient | null;
  private tenantId: string;
  private local: LocalData;

  constructor(config: NexaStoreConfig) {
    this.tenantId = config.tenantId;
    this.local = new LocalData(config.tenantId);
    this.client =
      config.client ??
      (config.supabaseUrl && config.supabaseAnonKey
        ? createClient(config.supabaseUrl, config.supabaseAnonKey, {
            // Own storage key, so signing in here never replaces the host site's session.
            auth: { storageKey: "nexa-admin-auth", detectSessionInUrl: false },
          })
        : null);
  }

  get isRemote() {
    return !!this.client;
  }

  /** The signed-in user's role for this tenant, or null if they have none. */
  async getRole(): Promise<AdminRole | null> {
    if (!this.client) return "admin";
    const { data, error } = await this.client.from("nexa_admins").select("role").eq("tenant_id", this.tenantId).maybeSingle();
    if (error) throw error;
    return (data?.role as AdminRole) ?? null;
  }

  /** Calls one of NEXA's edge functions as the signed-in administrator. */
  async callEdgeFunction<T = unknown>(name: string, body: Record<string, unknown>): Promise<T> {
    if (!this.client) {
      throw new Error(`${name} needs a Supabase project configured — not available in local/demo mode.`);
    }
    const { data, error } = await this.client.functions.invoke(name, { body: { ...body, tenantId: this.tenantId } });
    if (error) {
      const detail = await (error.context as Response | undefined)?.json?.().catch(() => null);
      throw new Error(detail?.error ?? error.message);
    }
    return data as T;
  }

  async listKnowledge(): Promise<KnowledgeItem[]> {
    const client = this.client;
    if (client) {
      const { data, error } = await client
        .from("nexa_knowledge_items")
        .select("*")
        .eq("tenant_id", this.tenantId)
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return (data ?? []).map(fromRowKnowledge);
    }
    return this.local.get<KnowledgeItem[]>("knowledge", []);
  }

  async upsertKnowledge(items: KnowledgeItem[]): Promise<void> {
    const client = this.client;
    if (client) {
      const rows = items.map(toRowKnowledge);
      const { error } = await client.from("nexa_knowledge_items").upsert(rows);
      if (error) throw error;
      return;
    }
    const existing = this.local.get<KnowledgeItem[]>("knowledge", []);
    const byId = new Map(existing.map((i) => [i.id, i]));
    for (const item of items) byId.set(item.id, item);
    this.local.set("knowledge", Array.from(byId.values()));
  }

  async deleteKnowledge(id: string): Promise<void> {
    const client = this.client;
    if (client) {
      const { error } = await client.from("nexa_knowledge_items").delete().eq("id", id).eq("tenant_id", this.tenantId);
      if (error) throw error;
      return;
    }
    const existing = this.local.get<KnowledgeItem[]>("knowledge", []);
    this.local.set("knowledge", existing.filter((i) => i.id !== id));
  }

  async listRules(): Promise<BehaviourRule[]> {
    const client = this.client;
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
    return this.local.get<BehaviourRule[]>("rules", []);
  }

  async upsertRule(rule: BehaviourRule): Promise<void> {
    const client = this.client;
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
    const existing = this.local.get<BehaviourRule[]>("rules", []);
    const byId = new Map(existing.map((r) => [r.id, r]));
    byId.set(rule.id, rule);
    this.local.set("rules", Array.from(byId.values()));
  }

  async listActions(): Promise<ActionDefinition[]> {
    const client = this.client;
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
    return this.local.get<ActionDefinition[]>("actions", []);
  }

  async upsertAction(action: ActionDefinition): Promise<void> {
    const client = this.client;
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
    const existing = this.local.get<ActionDefinition[]>("actions", []);
    const byId = new Map(existing.map((a) => [a.id, a]));
    byId.set(action.id, action);
    this.local.set("actions", Array.from(byId.values()));
  }

  async getResponseConfig(): Promise<ResponseConfig> {
    const client = this.client;
    if (client) {
      const { data, error } = await client
        .from("nexa_response_config")
        .select("config")
        .eq("tenant_id", this.tenantId)
        .maybeSingle();
      if (error) throw error;
      return { ...DEFAULT_RESPONSE_CONFIG, ...(data?.config ?? {}) };
    }
    return this.local.get<ResponseConfig>("responseConfig", DEFAULT_RESPONSE_CONFIG);
  }

  async setResponseConfig(config: ResponseConfig): Promise<void> {
    const client = this.client;
    if (client) {
      const { error } = await client.from("nexa_response_config").upsert({ tenant_id: this.tenantId, config });
      if (error) throw error;
      return;
    }
    this.local.set("responseConfig", config);
  }

  /**
   * Reads back logged conversation turns for this tenant, newest first,
   * capped at `limit` (default 500 — enough for the admin's analytics and
   * conversation review without pulling an unbounded table). Backs the
   * Overview analytics and Conversation Management list.
   */
  async listConversationTurns(limit = 500): Promise<ConversationTurnRecord[]> {
    const client = this.client;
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
      const m = key.match(new RegExp(`^${this.local.prefix}conversation:(.+)$`));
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
