// Shared by NEXA's edge functions. No secrets to configure for these helpers:
// Supabase provides SUPABASE_URL and the project's keys to every function.

export const cors = {
  "Access-Control-Allow-Origin": "*", // the widget runs on arbitrary client domains; no cookies are used
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, "content-type": "application/json" } });
}

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** Handles CORS, method and body checks; anything unexpected becomes a generic 500. */
export function serve(handler: (body: Record<string, unknown>, req: Request) => Promise<Response>) {
  Deno.serve(async (req) => {
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
    try {
      const raw = await readLimited(req.body, 20_000);
      if (raw.truncated) throw new HttpError(413, "Request too large");
      let body: unknown;
      try {
        body = JSON.parse(raw.text);
      } catch {
        throw new HttpError(400, "Invalid JSON body");
      }
      if (!body || typeof body !== "object" || Array.isArray(body)) throw new HttpError(400, "Invalid JSON body");
      return await handler(body as Record<string, unknown>, req);
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.message }, e.status);
      console.error(e);
      return json({ error: "Something went wrong" }, 500);
    }
  });
}

export async function readLimited(stream: ReadableStream<Uint8Array> | null, max: number) {
  const chunks: Uint8Array[] = [];
  let size = 0;
  let truncated = false;
  if (stream) {
    const reader = stream.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (size + value.length > max) {
        chunks.push(value.subarray(0, max - size));
        truncated = true;
        await reader.cancel();
        break;
      }
      size += value.length;
      chunks.push(value);
    }
  }
  return { text: await new Blob(chunks as BlobPart[]).text(), truncated };
}

function secretKey(): string {
  const named = Deno.env.get("SUPABASE_SECRET_KEYS");
  if (named) {
    const keys = JSON.parse(named) as Record<string, string>;
    const key = keys.default ?? Object.values(keys)[0];
    if (key) return key;
  }
  const legacy = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!legacy) throw new Error("No Supabase secret key available");
  return legacy;
}

/** Data API call with full access. Every caller must filter by tenant_id. */
export async function db<T>(path: string, body?: unknown): Promise<T> {
  const key = secretKey();
  const headers: Record<string, string> = { apikey: key, "content-type": "application/json" };
  if (!key.startsWith("sb_")) headers.authorization = `Bearer ${key}`; // legacy keys are JWTs, new ones are not
  const res = await fetch(`${Deno.env.get("SUPABASE_URL")}/rest/v1/${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Database returned ${res.status}: ${await res.text()}`);
  return (await res.json()) as T;
}

export function requireString(value: unknown, name: string, max: number): string {
  if (typeof value !== "string" || !value.trim() || value.length > max) throw new HttpError(400, `Invalid ${name}`);
  return value;
}

/** Only the last x-forwarded-for entry is written by the proxy; earlier ones are caller-supplied. */
function callerIp(req: Request): string {
  return req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() ?? "unknown";
}

export async function rateLimit(
  req: Request,
  o: { tenantId: string; scope: string; caller?: string; callerPerMinute: number; tenantLimit: number; tenantWindowSeconds: number },
) {
  const ok = await db<boolean>("rpc/nexa_rate_limit", {
    p_tenant: o.tenantId,
    p_scope: o.scope,
    p_caller: o.caller ?? callerIp(req),
    p_caller_limit: o.callerPerMinute,
    p_tenant_limit: o.tenantLimit,
    p_tenant_window: o.tenantWindowSeconds,
  });
  if (ok !== true) throw new HttpError(429, "Too many requests, please try again later");
}

/** Confirms the caller is a signed-in user holding one of `roles` for this tenant. */
export async function requireAdmin(req: Request, tenantId: string, roles: string[]): Promise<string> {
  const token = req.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];
  if (!token) throw new HttpError(401, "Sign in required");
  // Asking Auth works with every signing-key type and honours sign-out and bans.
  const res = await fetch(`${Deno.env.get("SUPABASE_URL")}/auth/v1/user`, {
    headers: { apikey: secretKey(), authorization: `Bearer ${token}` },
  });
  const user = res.ok ? await res.json() : null;
  if (typeof user?.id !== "string") throw new HttpError(401, "Sign in required");
  const rows = await db<{ role: string }[]>(
    `nexa_admins?select=role&tenant_id=eq.${encodeURIComponent(tenantId)}&user_id=eq.${encodeURIComponent(user.id)}`,
  );
  if (!rows[0] || !roles.includes(rows[0].role)) throw new HttpError(403, "Not allowed for this assistant");
  return user.id;
}

// --- Fetching addresses somebody typed in ----------------------------------

function isPublicIp(ip: string): boolean {
  if (ip.includes(":")) {
    // Only global unicast (2000::/3), minus documentation, Teredo and 6to4,
    // which can wrap a private IPv4 address.
    const [a, b] = ip.toLowerCase().split(":");
    const first = parseInt(a || "0", 16);
    if (first < 0x2000 || first > 0x3fff || first === 0x2002) return false;
    return !(first === 0x2001 && ["", "0", "0000", "db8", "0db8"].includes(b));
  }
  const p = ip.split(".").map(Number);
  if (p.length !== 4 || p.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return false;
  const [a, b, c] = p;
  return !(
    a === 0 || a === 10 || a === 127 || a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) || (a === 192 && b === 0 && (c === 0 || c === 2)) || (a === 198 && (b === 18 || b === 19)) ||
    (a === 198 && b === 51 && c === 100) || (a === 203 && b === 0 && c === 113)
  );
}

async function resolve(host: string, type: "A" | "AAAA"): Promise<string[]> {
  try {
    return await Deno.resolveDns(host, type);
  } catch (e) {
    if (e instanceof Deno.errors.NotFound) return [];
    throw new HttpError(400, "That address could not be looked up");
  }
}

async function assertPublicUrl(url: URL) {
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new HttpError(400, "Only http(s) addresses are supported");
  if (url.username || url.password || url.port) throw new HttpError(400, "Addresses with a login or a custom port are not supported");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  const literal = host.includes(":") || /^[\d.]+$/.test(host);
  const ips = literal ? [host] : [...(await resolve(host, "A")), ...(await resolve(host, "AAAA"))];
  if (!ips.length || !ips.every(isPublicIp)) throw new HttpError(400, "That address is not a public website");
}

/**
 * fetch() for admin-supplied addresses: refuses private and internal hosts and
 * re-checks every redirect. A host that changes its DNS between the check and
 * the request could still slip through; the edge runtime offers no way to pin
 * the address.
 */
export async function fetchPublic(address: string, init: RequestInit, maxRedirects: number): Promise<{ res: Response; url: URL }> {
  let url: URL;
  try {
    url = new URL(address);
  } catch {
    throw new HttpError(400, "Not a valid address");
  }
  for (let hop = 0; ; hop++) {
    await assertPublicUrl(url);
    let res: Response;
    try {
      res = await fetch(url, { ...init, redirect: "manual" });
    } catch {
      throw new HttpError(502, "That address could not be reached");
    }
    const location = res.headers.get("location");
    if (res.status < 300 || res.status > 399 || !location) return { res, url };
    await res.body?.cancel();
    if (hop >= maxRedirects) throw new HttpError(502, "Too many redirects");
    try {
      url = new URL(location, url);
    } catch {
      throw new HttpError(502, "The page redirects to an invalid address");
    }
  }
}
