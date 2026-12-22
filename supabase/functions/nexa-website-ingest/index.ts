// Fetches one approved page server-side and returns its visible text,
// paragraph-split, for the Knowledge Centre to review like any other text
// upload. Server-side on purpose: fetching an arbitrary URL from the
// browser hits that site's CORS policy (most sites don't allow it); a
// Supabase edge function has no such restriction. This does no AI
// processing — no summarising, no rewriting, no paid API — purely HTML to
// visible text, mirroring the honesty rule for OCR/transcription: it only
// extracts, it doesn't understand.
//
// Deploy: supabase functions deploy nexa-website-ingest
// Required secrets: none (makes a plain outbound fetch).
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

Deno.serve(async (req) => {
  const cors = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "content-type, apikey",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: cors });

  let body: { url?: string; tenantId?: string };
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body" }), { status: 400, headers: cors });
  }
  if (!body.url) {
    return new Response(JSON.stringify({ error: "url is required" }), { status: 400, headers: cors });
  }

  let parsed: URL;
  try {
    parsed = new URL(body.url);
  } catch {
    return new Response(JSON.stringify({ error: "Not a valid URL" }), { status: 400, headers: cors });
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return new Response(JSON.stringify({ error: "Only http(s) URLs are supported" }), { status: 400, headers: cors });
  }

  let res: Response;
  try {
    res = await fetch(parsed.toString(), {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: { "user-agent": "NexaKnowledgeIngest/1.0 (+admin-triggered)" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: `Could not fetch that page: ${String(e instanceof Error ? e.message : e)}` }), {
      status: 502,
      headers: cors,
    });
  }
  if (!res.ok) {
    return new Response(JSON.stringify({ error: `Page returned ${res.status}` }), { status: 502, headers: cors });
  }
  const contentType = res.headers.get("content-type") ?? "";
  if (!contentType.includes("text/html")) {
    return new Response(JSON.stringify({ error: `Expected an HTML page, got "${contentType}"` }), { status: 415, headers: cors });
  }

  const html = (await res.text()).slice(0, MAX_BYTES);
  const text = stripHtml(html);
  if (!text) {
    return new Response(JSON.stringify({ error: "No visible text found on that page" }), { status: 422, headers: cors });
  }

  return new Response(JSON.stringify({ text, sourceUrl: parsed.toString() }), {
    headers: { ...cors, "content-type": "application/json" },
  });
});
