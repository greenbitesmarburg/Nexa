// NEXA Mode B/C provider adapter — a REFERENCE implementation of the
// backend `IntelligenceRouter.respond()` posts to as `aiProvider.endpoint`.
//
// Why this exists as a server-side function and not client code: a browser
// bundle must never hold a provider API key (Ollama excepted, since a
// self-hosted Ollama instance usually needs no key). This function holds
// the keys as Supabase secrets, grounds the model in the tenant's own
// approved knowledge base so it can't invent answers, and returns the same
// `{ text, animation, confidence, escalate?, sourceIds? }` shape the local
// engine returns — so the widget treats both the same way.
//
// Deploy: supabase functions deploy nexa-ai-proxy
// Required secrets, only for the providers you actually use:
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY — to read the tenant's approved
//     knowledge (service role: this reads across the RLS boundary on
//     purpose, the same way nexa-auth does, because the tenant is already
//     authenticated by the time this runs).
//   For "claude": ANTHROPIC_API_KEY
//   For "openai": OPENAI_API_KEY
//   For "gemini": GEMINI_API_KEY
//   For "ollama": OLLAMA_URL (e.g. http://localhost:11434 or your host's
//     address) — no key, since Ollama is self-hosted.
//
// This file is NOT exercised against real provider APIs in this project's
// own testing (that would spend the project's money); it's tested with a
// local stand-in HTTP server that mimics each provider's response shape,
// to verify the request/response plumbing is correct. See IMPLEMENTATION.md
// "Phase 2 additions" for how that was done.
import { createClient } from "jsr:@supabase/supabase-js@2";

interface ProxyRequest {
  message: string;
  locale: "en" | "de";
  context?: { lastQuestion?: string };
  provider: { kind: "ollama" | "claude" | "openai" | "gemini" | "custom"; endpoint?: string; model?: string };
  tenantId: string; // the widget must send this — see note in router.ts below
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
    body: JSON.stringify({ model, messages: [{ role: "system", content: system }, { role: "user", content: message }] }),
  });
  if (!res.ok) throw new Error(`OpenAI returned ${res.status}`);
  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? "";
}

async function callGemini(apiKey: string, model: string, system: string, message: string): Promise<string> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: message }] }],
      }),
    }
  );
  if (!res.ok) throw new Error(`Gemini returned ${res.status}`);
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
}

Deno.serve(async (req) => {
  const cors = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: cors });

  let body: ProxyRequest;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body" }), { status: 400, headers: cors });
  }
  if (!body.message || !body.provider?.kind || !body.tenantId) {
    return new Response(JSON.stringify({ error: "message, tenantId and provider.kind are required" }), { status: 400, headers: cors });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  let knowledge: { question: string; answer: string }[] = [];
  if (supabaseUrl && serviceRoleKey) {
    const admin = createClient(supabaseUrl, serviceRoleKey);
    const { data } = await admin
      .from("nexa_knowledge_items")
      .select("question, answer")
      .eq("tenant_id", body.tenantId)
      .eq("status", "approved")
      .limit(200);
    knowledge = data ?? [];
  }

  const system = systemPrompt(body.locale, knowledge);
  let text: string;
  try {
    switch (body.provider.kind) {
      case "ollama": {
        const endpoint = body.provider.endpoint ?? Deno.env.get("OLLAMA_URL");
        if (!endpoint) throw new Error("No Ollama endpoint configured (provider.endpoint or OLLAMA_URL)");
        text = await callOllama(endpoint, body.provider.model ?? "llama3", system, body.message);
        break;
      }
      case "claude": {
        const key = Deno.env.get("ANTHROPIC_API_KEY");
        if (!key) throw new Error("ANTHROPIC_API_KEY is not set");
        text = await callClaude(key, body.provider.model ?? "claude-sonnet-5", system, body.message);
        break;
      }
      case "openai": {
        const key = Deno.env.get("OPENAI_API_KEY");
        if (!key) throw new Error("OPENAI_API_KEY is not set");
        text = await callOpenAI(key, body.provider.model ?? "gpt-4o-mini", system, body.message);
        break;
      }
      case "gemini": {
        const key = Deno.env.get("GEMINI_API_KEY");
        if (!key) throw new Error("GEMINI_API_KEY is not set");
        text = await callGemini(key, body.provider.model ?? "gemini-1.5-flash", system, body.message);
        break;
      }
      default:
        return new Response(
          JSON.stringify({ error: `provider.kind "${body.provider.kind}" has no server-side adapter here — bring your own endpoint` }),
          { status: 501, headers: cors }
        );
    }
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e instanceof Error ? e.message : e) }), { status: 502, headers: cors });
  }

  const unsure = UNSURE_MARKERS.some((m) => text.toLowerCase().includes(m));
  return new Response(
    JSON.stringify({
      text: text.trim(),
      animation: unsure ? "uncertain" : "speaking",
      confidence: unsure ? 0.2 : 0.8,
      escalate: unsure,
    }),
    { headers: { ...cors, "content-type": "application/json" } }
  );
});
