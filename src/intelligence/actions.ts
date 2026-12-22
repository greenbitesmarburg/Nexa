import type { ActionDefinition, ActionResult } from "../core/types";

export type WebhookRunner = (action: ActionDefinition, payload: Record<string, unknown>) => Promise<ActionResult>;

/** Blocks javascript: and similar addresses, which would run as code on the host's page. */
function safeUrl(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const base = typeof window !== "undefined" ? window.location.href : undefined;
    return ["http:", "https:", "mailto:", "tel:"].includes(new URL(value, base).protocol) ? value : null;
  } catch {
    return null;
  }
}

/**
 * Executes an approved ActionDefinition. Sensitive actions
 * (`requiresConfirmation: true`) must be confirmed by the caller before this
 * runs — see Widget.tsx's pending-action flow — this function itself does
 * not gate on that flag, it only executes.
 *
 * `navigate`/`link` are implemented (client-side only, no network call).
 * `webhook` goes through `runWebhook`, which keeps the address on the server;
 * only local/demo mode, where the address is in this browser anyway, posts to
 * it directly. `form` and `custom`
 * need a per-client adapter that does not exist yet — they return a clear
 * "not implemented" result rather than silently doing nothing, per the
 * project's "never fabricate a successful action" rule.
 */
export async function executeAction(action: ActionDefinition, payload: Record<string, unknown> = {}, runWebhook?: WebhookRunner): Promise<ActionResult> {
  switch (action.kind) {
    case "navigate": {
      const url = safeUrl(action.config.url);
      if (!url) return { ok: false, message: "Action has no usable web address." };
      if (typeof window !== "undefined") window.location.assign(url);
      return { ok: true, message: `Navigating to ${url}` };
    }
    case "link": {
      const url = safeUrl(action.config.url);
      if (!url) return { ok: false, message: "Action has no usable web address." };
      if (typeof window !== "undefined") window.open(url, "_blank", "noopener,noreferrer");
      return { ok: true, message: `Opened ${url} in a new tab` };
    }
    case "webhook": {
      if (runWebhook) {
        try {
          return await runWebhook(action, payload);
        } catch {
          return { ok: false, message: "Could not reach the server." };
        }
      }
      const url = action.config.url as string | undefined;
      if (!url) return { ok: false, message: "Action has no configured webhook URL." };
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ actionId: action.id, tenantId: action.tenantId, payload }),
        });
        if (!res.ok) return { ok: false, message: `Webhook returned ${res.status}` };
        const data = await res.json().catch(() => ({}));
        return { ok: true, message: "Done.", data };
      } catch (e) {
        return { ok: false, message: `Could not reach the webhook: ${(e as Error).message}` };
      }
    }
    case "form":
    case "custom":
      return {
        ok: false,
        message: `Action kind "${action.kind}" needs a per-client adapter that is not implemented yet.`,
      };
    default:
      return { ok: false, message: "Unknown action kind." };
  }
}
