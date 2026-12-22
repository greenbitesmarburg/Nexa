import type { ActionDefinition, ActionResult, BehaviourRule, KnowledgeItem, NexaConfig } from "../core/types";
import { DEFAULT_RESPONSE_CONFIG, LocalData, type ResponseConfig } from "./shared";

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
export class WidgetStore {
  private tenantId: string;
  private url?: string;
  private key?: string;
  private local: LocalData;
  private sessionId = randomUuid();

  constructor(config: Pick<NexaConfig, "tenantId" | "supabaseUrl" | "supabaseAnonKey">) {
    this.tenantId = config.tenantId;
    if (config.supabaseUrl && config.supabaseAnonKey) {
      this.url = config.supabaseUrl.replace(/\/+$/, "");
      this.key = config.supabaseAnonKey;
    }
    this.local = new LocalData(config.tenantId);
  }

  private post(path: string, body: unknown): Promise<Response> {
    return fetch(`${this.url}${path}`, {
      method: "POST",
      headers: { "content-type": "application/json", apikey: this.key! },
      body: JSON.stringify(body),
    });
  }

  async load(): Promise<WidgetData> {
    if (!this.url) {
      return {
        knowledge: this.local.get<KnowledgeItem[]>("knowledge", []),
        rules: this.local.get<BehaviourRule[]>("rules", []),
        actions: this.local.get<ActionDefinition[]>("actions", []),
        responseConfig: this.local.get<ResponseConfig>("responseConfig", DEFAULT_RESPONSE_CONFIG),
      };
    }
    const res = await this.post("/rest/v1/rpc/nexa_widget_bootstrap", { p_tenant: this.tenantId });
    if (!res.ok) throw new Error(`NEXA could not load its content (${res.status})`);
    const data = await res.json();
    if (!data) throw new Error(`NEXA assistant "${this.tenantId}" does not exist or is switched off`);
    // The server sends only what a visitor may see; fill in the rest of the shared types.
    const tenantId = this.tenantId;
    return {
      knowledge: data.knowledge.map((k: any): KnowledgeItem => ({
        ...k,
        category: k.category ?? undefined,
        tenantId,
        sourceType: "manual",
        status: "approved",
        version: 1,
        createdAt: "",
        updatedAt: "",
      })),
      rules: data.rules.map((r: any): BehaviourRule => ({
        ...r,
        responseText: r.responseText ?? undefined,
        actionId: r.actionId ?? undefined,
        tenantId,
        name: "",
        enabled: true,
      })),
      actions: data.actions.map((a: any): ActionDefinition => ({ ...a, tenantId })),
      responseConfig: { ...DEFAULT_RESPONSE_CONFIG, ...data.responseConfig },
    };
  }

  async logTurn(role: "user" | "assistant", text: string, meta: { confidence?: number; escalate?: boolean } = {}): Promise<void> {
    if (!this.url) {
      const key = `conversation:${this.sessionId}`;
      this.local.set(key, [...this.local.get<unknown[]>(key, []), { role, text, meta, createdAt: new Date().toISOString() }]);
      return;
    }
    const res = await this.post("/rest/v1/rpc/nexa_log_message", {
      p_tenant: this.tenantId,
      p_session: this.sessionId,
      p_role: role,
      p_text: text.slice(0, 4000),
      p_confidence: meta.confidence ?? null,
      p_escalate: meta.escalate ?? null,
    });
    if (!res.ok) throw new Error(`NEXA could not log a message (${res.status})`);
  }

  /** Remote mode only: the webhook's address is never sent to the browser. */
  async runWebhook(action: ActionDefinition, payload: Record<string, unknown>): Promise<ActionResult> {
    const res = await this.post("/functions/v1/nexa-action", {
      tenantId: this.tenantId,
      actionId: action.id,
      payload,
      confirmed: true, // Widget.tsx only gets here after the visitor pressed "Yes" when that is required
    });
    if (res.ok) return { ok: true, message: "Done." };
    const data = await res.json().catch(() => ({}));
    return { ok: false, message: data.error ?? "The action could not be completed" };
  }

  get isRemote() {
    return !!this.url;
  }
}

/** crypto.randomUUID() only exists on https pages; getRandomValues works everywhere. */
function randomUuid(): string {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
