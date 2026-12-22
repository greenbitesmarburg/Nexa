// Runs a "webhook" action for the widget, so the webhook's address stays on
// the server. Public: visitors call it, so it only runs actions an
// administrator saved, passes on no more than a small payload, and is
// rate-limited. The webhook's own reply is never returned to the visitor.
//
// The receiving system should treat a call as "a website visitor pressed this
// button", not as proof of who they are.
//
// Deploy: supabase functions deploy nexa-action --no-verify-jwt
// Secrets: none to set.
import { db, fetchPublic, HttpError, json, rateLimit, requireString, serve } from "../_shared/nexa.ts";

serve(async (body, req) => {
  const tenantId = requireString(body.tenantId, "tenantId", 63);
  const actionId = requireString(body.actionId, "actionId", 100);
  const payload = body.payload ?? {};
  if (typeof payload !== "object" || Array.isArray(payload) || JSON.stringify(payload).length > 4000) {
    throw new HttpError(400, "Invalid payload");
  }

  await rateLimit(req, { tenantId, scope: "action", callerPerMinute: 5, tenantLimit: 300, tenantWindowSeconds: 3600 });

  const [action] = await db<{ id: string; requires_confirmation: boolean; config: { url?: unknown } }[]>(
    `nexa_actions?select=id,requires_confirmation,config,nexa_tenants!inner(widget_enabled)&nexa_tenants.widget_enabled=is.true` +
      `&kind=eq.webhook&tenant_id=eq.${encodeURIComponent(tenantId)}&id=eq.${encodeURIComponent(actionId)}`,
  );
  if (!action) throw new HttpError(404, "Unknown action");
  if (action.requires_confirmation && body.confirmed !== true) throw new HttpError(409, "This action needs confirmation");
  if (typeof action.config?.url !== "string") throw new HttpError(422, "This action is not set up yet");

  const { res } = await fetchPublic(
    action.config.url,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ tenantId, actionId, payload }),
      signal: AbortSignal.timeout(10_000),
    },
    0,
  );
  await res.body?.cancel();
  if (!res.ok) throw new HttpError(502, "The action could not be completed");
  return json({ ok: true });
});
