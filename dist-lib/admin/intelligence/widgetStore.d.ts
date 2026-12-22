import { ActionDefinition, ActionResult, BehaviourRule, KnowledgeItem, NexaConfig } from '../core/types';
import { ResponseConfig } from './shared';
export interface WidgetData {
    knowledge: KnowledgeItem[];
    rules: BehaviourRule[];
    actions: ActionDefinition[];
    responseConfig: ResponseConfig;
}
/**
 * Data access for the public widget. It can do exactly what any visitor is
 * allowed to: load published content, append to the current conversation and
 * run an approved webhook action. Everything else lives in the admin-only
 * NexaStore, which must not be imported here.
 *
 * Plain fetch with the publishable key and no user token, on purpose: a full
 * Supabase client on the host's page would pick up (and refresh) the host
 * site's own login session.
 */
export declare class WidgetStore {
    private tenantId;
    private url?;
    private key?;
    private local;
    private sessionId;
    constructor(config: Pick<NexaConfig, "tenantId" | "supabaseUrl" | "supabaseAnonKey">);
    private post;
    load(): Promise<WidgetData>;
    logTurn(role: "user" | "assistant", text: string, meta?: {
        confidence?: number;
        escalate?: boolean;
    }): Promise<void>;
    /** Remote mode only: the webhook's address is never sent to the browser. */
    runWebhook(action: ActionDefinition, payload: Record<string, unknown>): Promise<ActionResult>;
    get isRemote(): boolean;
}
