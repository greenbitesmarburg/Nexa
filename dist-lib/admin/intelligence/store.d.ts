import { SupabaseClient } from '@supabase/supabase-js';
import { ActionDefinition, BehaviourRule, KnowledgeItem, NexaConfig } from '../core/types';
import { ResponseConfig } from './shared';
export { DEFAULT_RESPONSE_CONFIG, type ResponseConfig } from './shared';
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
export declare class NexaStore {
    /** Null in local/demo mode. */
    readonly client: SupabaseClient | null;
    private tenantId;
    private local;
    constructor(config: NexaStoreConfig);
    get isRemote(): boolean;
    /** The signed-in user's role for this tenant, or null if they have none. */
    getRole(): Promise<AdminRole | null>;
    /** Calls one of NEXA's edge functions as the signed-in administrator. */
    callEdgeFunction<T = unknown>(name: string, body: Record<string, unknown>): Promise<T>;
    listKnowledge(): Promise<KnowledgeItem[]>;
    upsertKnowledge(items: KnowledgeItem[]): Promise<void>;
    deleteKnowledge(id: string): Promise<void>;
    listRules(): Promise<BehaviourRule[]>;
    upsertRule(rule: BehaviourRule): Promise<void>;
    listActions(): Promise<ActionDefinition[]>;
    upsertAction(action: ActionDefinition): Promise<void>;
    getResponseConfig(): Promise<ResponseConfig>;
    setResponseConfig(config: ResponseConfig): Promise<void>;
    /**
     * Reads back logged conversation turns for this tenant, newest first,
     * capped at `limit` (default 500 — enough for the admin's analytics and
     * conversation review without pulling an unbounded table). Backs the
     * Overview analytics and Conversation Management list.
     */
    listConversationTurns(limit?: number): Promise<ConversationTurnRecord[]>;
}
export interface ConversationTurnRecord {
    sessionId: string;
    role: "user" | "assistant" | "system";
    text: string;
    meta: Record<string, unknown>;
    createdAt: string;
}
