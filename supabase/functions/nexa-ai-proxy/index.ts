// NEXA Mode B/C provider adapter: the backend that `aiProvider.endpoint` points
// at. It holds the provider keys, grounds the model in the tenant's approved
// knowledge, and returns the same `{ text, animation, confidence, escalate? }`
// shape as the local engine.
//
// Public: visitors call it, so nothing that costs money is up to the caller.
// Provider, model and daily limit come from the tenant's row in nexa_tenants
// (ai_provider, ai_model, ai_daily_limit), and it is off until ai_provider is
// set. Any provider, model or endpoint in the request is ignored.
//
// Deploy: supabase functions deploy nexa-ai-proxy --no-verify-jwt
// Secrets, only for the provider you use: ANTHROPIC_API_KEY, OPENAI_API_KEY,
// GEMINI_API_KEY, or OLLAMA_URL (an address the edge function can reach).
//
// Not run against real provider APIs in this project's own testing, since that
// would spend money; tests use a stand-in server. See IMPLEMENTATION.md.
import { db, HttpError, json, rateLimit, requireString, serve } from "../_shared/nexa.ts";

interface Tenant {
  ai_provider: "ollama" | "claude" | "openai" | "gemini" | null;
  ai_model: string | null;
  ai_daily_limit: number;
}

const UNSURE_MARKERS = ["i don't know", "i'm not sure", "ich weiß nicht", "keine ahnung", "not sure"];

function systemPrompt(locale: string, knowledge: { question: string; answer: string }[]): string {
  const facts = knowledge.map((k) => `Q: ${k.question}\nA: ${k.answer}`).join("\n\n");
  const lang = locale === "de" ? "German" : "English";
  return [
    `You are a helpful customer assistant. Answer ONLY using the facts below.`,
    `If the facts don't cover the question, say "I'm not sure about that one" (in ${lang}) — never guess or invent an answer.`,
    `Reply in ${lang}, in 1-3 short sentences.`,
    ``,
    `Known facts:`,
    facts || "(no approved knowledge items yet)",
  ].join("\n");
}

async function callOllama(endpoint: string, model: string, system: string, message: string): Promise<string> {
  const res = await fetch(`${endpoint}/api/chat`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ model, stream: false, messages: [{ role: "system", content: system }, { role: "user", content: message }] }),
  });
  if (!res.ok) throw new Error(`Ollama returned ${res.status}`);
  const data = await res.json();
  return data.message?.content ?? "";
}

async function callClaude(apiKey: string, model: string, system: string, message: string): Promise<string> {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model, max_tokens: 300, system, messages: [{ role: "user", content: message }] }),
  });
  if (!res.ok) throw new Error(`Claude returned ${res.status}`);
  const data = await res.json();
  return data.content?.[0]?.text ?? "";
}

async function callOpenAI(apiKey: string, model: string, system: string, message: string): Promise<string> {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model, max_tokens: 300, messages: [{ role: "system", content: system }, { role: "user", content: message }] }),
  });
  if (!res.ok) throw new Error(`OpenAI returned ${res.status}`);
  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? "";
}

async function callGemini(apiKey: string, model: string, system: string, message: string): Promise<string> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: message }] }],
        generationConfig: { maxOutputTokens: 300 },
      }),
    }
  );
  if (!res.ok) throw new Error(`Gemini returned ${res.status}`);
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
}

function secret(name: string): string {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

serve(async (body, req) => {
  const tenantId = requireString(body.tenantId, "tenantId", 63);
  const message = requireString(body.message, "message", 1000);
  const locale = body.locale === "de" ? "de" : "en";
  const filter = `tenant_id=eq.${encodeURIComponent(tenantId)}`;

  const [tenant] = await db<Tenant[]>(`nexa_tenants?select=ai_provider,ai_model,ai_daily_limit&widget_enabled=is.true&${filter}`);
  if (!tenant?.ai_provider) throw new HttpError(403, "AI answers are not enabled for this assistant");
  await rateLimit(req, { tenantId, scope: "ai", callerPerMinute: 10, tenantLimit: tenant.ai_daily_limit, tenantWindowSeconds: 86400 });

  const knowledge = await db<{ question: string; answer: string }[]>(
    `nexa_knowledge_items?select=question,answer&status=eq.approved&limit=200&${filter}`,
  );
  const system = systemPrompt(locale, knowledge);
  const model = tenant.ai_model;
  let text: string;
  try {
    switch (tenant.ai_provider) {
      case "ollama":
        text = await callOllama(secret("OLLAMA_URL"), model ?? "llama3", system, message);
        break;
      case "claude":
        text = await callClaude(secret("ANTHROPIC_API_KEY"), model ?? "claude-sonnet-5", system, message);
        break;
      case "openai":
        text = await callOpenAI(secret("OPENAI_API_KEY"), model ?? "gpt-4o-mini", system, message);
        break;
      case "gemini":
        text = await callGemini(secret("GEMINI_API_KEY"), model ?? "gemini-1.5-flash", system, message);
        break;
    }
  } catch (e) {
    console.error(e); // details stay in the function log
    throw new HttpError(502, "The AI provider is unavailable");
  }

  const unsure = UNSURE_MARKERS.some((m) => text.toLowerCase().includes(m));
  return json({
    text: text.trim(),
    animation: unsure ? "uncertain" : "speaking",
    confidence: unsure ? 0.2 : 0.8,
    escalate: unsure,
  });
});
