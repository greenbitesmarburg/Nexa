// Runs the real edge functions in Deno behind one port. Only the outside world
// is faked: DNS answers and responses for *.test hosts and the AI provider.
const calls: { url: string; body: string; headers: Record<string, string> }[] = [];
const dns: Record<string, string[]> = {
  "hook.test": ["93.184.216.34"],
  "page.test": ["93.184.216.34"],
  "internal.test": ["10.0.0.5"],
  "mixed.test": ["93.184.216.34", "127.0.0.1"],
};
Deno.resolveDns = ((host: string, type: string) => {
  if (type === "A" && dns[host]) return Promise.resolve(dns[host]);
  return Promise.reject(new Deno.errors.NotFound("no record"));
}) as typeof Deno.resolveDns;

const realFetch = globalThis.fetch;
globalThis.fetch = (async (input: string | URL, init?: RequestInit) => {
  const url = new URL(String(input));
  if (url.hostname === "127.0.0.1" && url.port === Deno.env.get("GATEWAY_PORT")) return realFetch(input, init);
  calls.push({ url: url.href, body: String(init?.body ?? ""), headers: Object.fromEntries(new Headers(init?.headers)) });
  if (url.hostname === "api.anthropic.com") return Response.json({ content: [{ text: "Nine to six" }] });
  if (url.pathname === "/to-internal") return new Response(null, { status: 302, headers: { location: "http://169.254.169.254/latest" } });
  if (url.hostname === "page.test") return new Response("<p>Visible</p><script>x</script>", { headers: { "content-type": "text/html" } });
  return new Response("SECRET-webhook-reply");
}) as typeof fetch;

const realServe = Deno.serve;
const handlers: Record<string, (req: Request) => Promise<Response>> = {};
for (const name of ["nexa-action", "nexa-ai-proxy", "nexa-website-ingest"]) {
  // deno-lint-ignore no-explicit-any
  (Deno as any).serve = (h: any) => (handlers[name] = h);
  await import(`../../supabase/functions/${name}/index.ts`);
}
realServe({ hostname: "127.0.0.1", port: Number(Deno.env.get("PORT")) }, (req) => {
  const name = new URL(req.url).pathname.slice(1);
  if (name === "__calls") return Response.json(calls.splice(0));
  return handlers[name]?.(req) ?? new Response("Not found", { status: 404 });
});
