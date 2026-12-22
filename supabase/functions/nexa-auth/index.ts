// NEXA tenant auth edge function.
//
// Exchanges a tenant's long-lived widget key (safe to ship in client config —
// see 0002_tenant_auth.sql) for a short-lived JWT carrying a `tenant_id`
// claim, signed with the project's own JWT secret so PostgREST accepts it
// and exposes the claim to RLS via `nexa_current_tenant()`.
//
// Deploy: supabase functions deploy nexa-auth
// Required secrets (supabase secrets set ...):
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY — for the hash lookup (service
//     role, because nexa_tenants has no public RLS policy)
//   NEXA_JWT_SECRET — the project's JWT secret (Project Settings → API);
//     must match exactly, or PostgREST will reject the signed token.
import { createClient } from "jsr:@supabase/supabase-js@2";
import { create as createJwt } from "jsr:@wok/djwt@3";

const TOKEN_TTL_SECONDS = 60 * 30; // 30 minutes — short-lived by design

async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
}

Deno.serve(async (req) => {
  const cors = {
    "Access-Control-Allow-Origin": "*", // widget runs on arbitrary client domains
    "Access-Control-Allow-Headers": "content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: cors });

  let body: { tenantId?: string; widgetKey?: string };
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body" }), { status: 400, headers: cors });
  }
  const { tenantId, widgetKey } = body;
  if (!tenantId || !widgetKey) {
    return new Response(JSON.stringify({ error: "tenantId and widgetKey are required" }), { status: 400, headers: cors });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const jwtSecret = Deno.env.get("NEXA_JWT_SECRET");
  if (!supabaseUrl || !serviceRoleKey || !jwtSecret) {
    return new Response(JSON.stringify({ error: "Edge function is missing required secrets" }), { status: 500, headers: cors });
  }

  const admin = createClient(supabaseUrl, serviceRoleKey);
  const { data: tenant, error } = await admin
    .from("nexa_tenants")
    .select("tenant_id, widget_key_hash")
    .eq("tenant_id", tenantId)
    .maybeSingle();

  if (error || !tenant) {
    return new Response(JSON.stringify({ error: "Unknown tenant" }), { status: 401, headers: cors });
  }

  const providedHash = await sha256Hex(widgetKey);
  if (providedHash !== tenant.widget_key_hash) {
    return new Response(JSON.stringify({ error: "Invalid widget key" }), { status: 401, headers: cors });
  }

  const now = Math.floor(Date.now() / 1000);
  const key = await importHmacKey(jwtSecret);
  const token = await createJwt(
    { alg: "HS256", typ: "JWT" },
    { role: "authenticated", tenant_id: tenant.tenant_id, iat: now, exp: now + TOKEN_TTL_SECONDS },
    key
  );

  return new Response(JSON.stringify({ token, expiresIn: TOKEN_TTL_SECONDS }), {
    headers: { ...cors, "content-type": "application/json" },
  });
});
