// Fetches one approved page server-side and returns its visible text for the
// Knowledge Centre to review like any other upload. Server-side because most
// sites don't let another site's browser code read them. It only extracts
// text; there is no AI, summarising or rewriting.
//
// Administrators only: the caller must be signed in and be an editor or admin
// of the tenant. Private and internal addresses are refused.
//
// Deploy: supabase functions deploy nexa-website-ingest --no-verify-jwt
// Secrets: none to set.
import { fetchPublic, HttpError, json, rateLimit, readLimited, requireAdmin, requireString, serve } from "../_shared/nexa.ts";

const MAX_BYTES = 2_000_000; // 2MB cap — a knowledge source, not a full site mirror
const FETCH_TIMEOUT_MS = 10_000;

function stripHtml(html: string): string {
  const withoutNoise = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");
  // Block-level tags become paragraph breaks so the existing
  // paragraph-based knowledge parser gets sensible chunks, not one wall of text.
  const withBreaks = withoutNoise.replace(/<\/(p|div|li|h[1-6]|br|tr)>/gi, "\n\n").replace(/<[^>]+>/g, " ");
  return withBreaks
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

serve(async (body, req) => {
  const tenantId = requireString(body.tenantId, "tenantId", 63);
  const userId = await requireAdmin(req, tenantId, ["editor", "admin"]);
  const address = requireString(body.url, "url", 2000);
  await rateLimit(req, { tenantId, scope: "ingest", caller: userId, callerPerMinute: 10, tenantLimit: 200, tenantWindowSeconds: 3600 });

  const { res, url } = await fetchPublic(
    address,
    { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS), headers: { "user-agent": "NexaKnowledgeIngest/1.0 (+admin-triggered)" } },
    3,
  );
  if (!res.ok) throw new HttpError(502, `Page returned ${res.status}`);
  const contentType = res.headers.get("content-type") ?? "";
  if (!contentType.includes("text/html")) throw new HttpError(415, "That address is not an HTML page");

  const text = stripHtml((await readLimited(res.body, MAX_BYTES)).text);
  if (!text) throw new HttpError(422, "No visible text found on that page");
  return json({ text, sourceUrl: url.toString() });
});
