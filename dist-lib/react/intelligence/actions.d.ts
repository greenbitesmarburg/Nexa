import { ActionDefinition, ActionResult } from '../core/types';
export type WebhookRunner = (action: ActionDefinition, payload: Record<string, unknown>) => Promise<ActionResult>;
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
export declare function executeAction(action: ActionDefinition, payload?: Record<string, unknown>, runWebhook?: WebhookRunner): Promise<ActionResult>;
