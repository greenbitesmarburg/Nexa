// Attacks NEXA over HTTP the way an outsider would, on a database that also
// holds a website's own tables. Run with: npm run test:security
import assert from "node:assert/strict";
import { generateKeyPairSync, randomUUID } from "node:crypto";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { build } from "esbuild";
import { jwt, PUBLISHABLE, root, startStack } from "./stack.mjs";

const TABLES = ["nexa_tenants", "nexa_admins", "nexa_knowledge_items", "nexa_behaviour_rules", "nexa_actions",
  "nexa_response_config", "nexa_conversation_messages", "nexa_rate_limits"];
const id = (n) => `00000000-0000-4000-8000-00000000000${n}`;
const user = (n) => jwt({ role: "authenticated", aud: "authenticated", sub: id(n) });
const [admin, editor, viewer, otherAdmin, customer, siteAdmin] = ["a", "e", "1", "b", "c", "d"].map(user);
let s;
let ipCounter = 0;
const newIp = () => `203.0.113.${++ipCounter}`;

async function call(path, { method = "GET", body, token, headers = {} } = {}) {
  const res = await fetch(s.url + path, {
    method: body === undefined ? method : method === "GET" ? "POST" : method,
    headers: { apikey: PUBLISHABLE, "content-type": "application/json", prefer: "return=representation", "x-test-ip": newIp(),
      ...(token ? { authorization: `Bearer ${token}` } : {}), ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let data = text;
  try { data = JSON.parse(text); } catch {}
  return { status: res.status, data, text };
}
const rest = (path, o) => call(`/rest/v1/${path}`, o);
const fn = (name, body, o) => call(`/functions/v1/${name}`, { ...o, body });
const log = (over = {}, o) =>
  rest("rpc/nexa_log_message", { ...o, body: { p_tenant: "acme", p_session: randomUUID(), p_role: "user", p_text: "hi", ...over } });
const outbound = async () => (await call("/functions/v1/__calls")).data;
async function bundle(entry) {
  const out = await build({ entryPoints: [join(root, entry)], bundle: true, format: "esm", write: false, platform: "node", loader: { ".css": "text" } });
  return out.outputFiles[0].text;
}
const load = async (entry) => import(`data:text/javascript;base64,${Buffer.from(await bundle(entry)).toString("base64")}`);

before(async () => { s = await startStack(); });
after(() => s?.stop());

test("installing NEXA leaves the host's tables, policies, grants and extensions untouched", () => {
  assert.equal(s.hostState(), s.hostBefore);
});

test("a visitor cannot read, add, change or delete rows in any NEXA table", async () => {
  for (const t of TABLES) {
    const before = s.sql(`select count(*) from ${t}`);
    const [column, value] = t === "nexa_rate_limits" ? ["bucket", "acme|log"] : ["tenant_id", "acme"];
    for (const [method, body] of [["GET"], ["POST", { [column]: value }], ["PATCH", { [column]: value }], ["DELETE"]]) {
      const r = await rest(`${t}?${column}=eq.${value}`, { method, body });
      assert.ok([401, 403].includes(r.status), `${method} ${t}: ${r.status} ${r.text}`);
      assert.match(r.text, /42501/, `${method} ${t}`);
    }
    assert.equal(s.sql(`select count(*) from ${t}`), before, t);
  }
});

test("the visitor's content holds only what the widget needs", async () => {
  const r = await rest("rpc/nexa_widget_bootstrap", { body: { p_tenant: "acme" } });
  assert.equal(r.status, 200);
  assert.doesNotMatch(r.text, /SECRET/);
  assert.doesNotMatch(r.text, /hook\.test|internal\.test/);
  assert.deepEqual(r.data.knowledge.map((k) => k.answer), ["Nine to six"]);
  assert.deepEqual(r.data.rules.map((x) => x.id), ["r1"]);
  assert.deepEqual(r.data.actions.find((a) => a.id === "link").config, { url: "https://acme.example/menu" });
  assert.deepEqual(r.data.actions.find((a) => a.id === "hook").config, {});
  assert.deepEqual(r.data.responseConfig, { greetings: { en: "Welcome to Acme" } });
});

test("unknown and switched-off assistants give nothing away", async () => {
  for (const t of ["off", "nope", "' or 1=1 --", ""]) {
    const r = await rest("rpc/nexa_widget_bootstrap", { body: { p_tenant: t } });
    assert.equal(r.data, null, t);
    assert.equal((await log({ p_tenant: t })).status, 404, t);
  }
});

test("a visitor can add to a conversation but gets nothing back", async () => {
  const session = randomUUID();
  const r = await log({ p_session: session, p_text: "<img src=x onerror=alert(1)>", p_confidence: 0.4, p_escalate: true });
  assert.equal(r.status, 204);
  assert.equal(r.text, "");
  assert.equal(s.sql(`select role||'|'||text||'|'||(meta->>'escalate') from nexa_conversation_messages where session_id='${session}'`),
    "user|<img src=x onerror=alert(1)>|true");
});

test("malformed messages are refused", async () => {
  for (const bad of [{ p_role: "system" }, { p_role: null }, { p_text: "" }, { p_text: null }, { p_text: "x".repeat(4001) }, { p_session: null }, { p_session: "abc" }]) {
    assert.equal((await log(bad)).status, 400, JSON.stringify(bad).slice(0, 60));
  }
});

test("flooding is limited per address, and faking the address header doesn't help", async () => {
  const headers = { "x-test-ip": "192.0.2.77" };
  const codes = [];
  for (let i = 0; i < 130; i++) codes.push((await log({}, { headers: { ...headers, "x-forwarded-for": `10.1.1.${i}` } })).status);
  const ok = codes.filter((c) => c === 204).length;
  assert.ok(ok >= 60 && ok <= 120, `${ok} accepted`); // 60 a minute; the run may straddle two minutes
  assert.equal(codes.at(-1), 429);
  assert.equal((await log()).status, 204, "other visitors are unaffected");
  assert.equal(s.sql("select count(*) from nexa_rate_limits where bucket like '%192.0.2.77%'"), "0", "no plain IP stored");
});

test("rotating addresses still hits the ceiling for the whole assistant", async () => {
  s.sql("update nexa_rate_limits set hits = 5000 where bucket = 'acme|log'");
  assert.equal((await log()).status, 429);
  s.sql("delete from nexa_rate_limits");
});

test("a visitor cannot call the internal rate-limit function", async () => {
  const body = { p_tenant: "acme", p_scope: "ai", p_caller: "x", p_caller_limit: 1, p_tenant_limit: 1 };
  for (const token of [undefined, customer, admin]) {
    assert.match((await rest("rpc/nexa_rate_limit", { body, token })).text, /42501/);
  }
});

test("using NEXA gives a visitor nothing on the host's own tables", async () => {
  assert.deepEqual((await rest("site_orders")).data, []);
  assert.ok((await rest("site_orders", { body: { item: "x" } })).status >= 400);
  assert.equal((await rest("site_posts")).data.length, 1, "the host's public content still works");
});

test("site administrators and NEXA administrators are separate", async () => {
  for (const t of ["contact_leads", "audit_bookings"]) {
    assert.equal((await rest(t, { token: siteAdmin })).data.length, 1, "the site's own administrator still works");
    for (const token of [undefined, admin, customer]) assert.deepEqual((await rest(t, { token })).data, [], t);
  }
  assert.equal((await rest("audit_bookings", { body: { email: "new@example.test" }, headers: { prefer: "return=minimal" } })).status, 201, "visitors can still book");
  s.sql("delete from audit_bookings where email = 'new@example.test'");
  assert.deepEqual((await rest("nexa_knowledge_items", { token: siteAdmin })).data, []);
  assert.deepEqual((await rest("nexa_conversation_messages", { token: siteAdmin })).data, []);
  assert.equal((await fn("nexa-website-ingest", { tenantId: "acme", url: "https://page.test/" }, { token: siteAdmin })).status, 403);
});

test("a signed-in customer of the host site has no NEXA administration", async () => {
  assert.equal((await rest("site_orders", { token: customer })).data.length, 1, "their own site still works");
  for (const t of TABLES.filter((x) => !["nexa_tenants", "nexa_rate_limits"].includes(x))) {
    assert.deepEqual((await rest(t, { token: customer })).data, [], t);
  }
  assert.match((await rest("nexa_tenants", { token: customer })).text, /42501/);
  const own = { tenant_id: "acme", user_id: id("c"), role: "admin" };
  assert.match((await rest("nexa_admins", { token: customer, body: own })).text, /42501/);
  assert.match((await rest("nexa_knowledge_items", { token: customer, body: { id: "z", tenant_id: "acme", question: "q", answer: "a", source_type: "manual", status: "approved" } })).text, /42501/);
  assert.deepEqual((await rest("nexa_knowledge_items?id=eq.k1", { token: customer, method: "PATCH", body: { answer: "hacked" } })).data, []);
  assert.deepEqual((await rest("nexa_knowledge_items?id=eq.k1", { token: customer, method: "DELETE" })).data, []);
});

test("forged tokens are refused", async () => {
  const attacker = generateKeyPairSync("ec", { namedCurve: "P-256" }).privateKey;
  const claims = { role: "authenticated", sub: id("a"), tenant_id: "acme" };
  const forged = jwt(claims, attacker);
  const none = `${Buffer.from('{"alg":"none"}').toString("base64url")}.${Buffer.from(JSON.stringify(claims)).toString("base64url")}.`;
  for (const token of [forged, none]) {
    assert.equal((await rest("nexa_knowledge_items", { token })).status, 401);
    assert.equal((await fn("nexa-website-ingest", { tenantId: "acme", url: "https://page.test/" }, { token })).status, 401);
  }
  // The old design trusted a tenant_id claim. It must mean nothing now.
  assert.deepEqual((await rest("nexa_knowledge_items", { token: jwt({ role: "authenticated", tenant_id: "acme" }) })).data, []);
});

test("administrators reach their own tenant only", async () => {
  const mine = (await rest("nexa_knowledge_items?select=tenant_id", { token: admin })).data;
  assert.ok(mine.length >= 3 && mine.every((k) => k.tenant_id === "acme"));
  assert.ok((await rest("nexa_conversation_messages", { token: admin })).data.every((m) => m.tenant_id === "acme"));
  assert.deepEqual((await rest("nexa_actions?tenant_id=eq.acme", { token: otherAdmin })).data, []);
  assert.match((await rest("nexa_knowledge_items?id=eq.k1&tenant_id=eq.acme", { token: admin, method: "PATCH", body: { tenant_id: "other", id: "moved" } })).text, /42501/);
  assert.deepEqual((await rest("nexa_admins", { token: admin })).data.map((m) => m.user_id), [id("a")]);
  assert.match((await rest("nexa_admins?tenant_id=eq.acme", { token: admin, method: "PATCH", body: { tenant_id: "other" } })).text, /42501/);
});

test("roles are enforced by the database", async () => {
  assert.ok((await rest("nexa_knowledge_items", { token: viewer })).data.length >= 3);
  assert.deepEqual((await rest("nexa_knowledge_items?id=eq.k2", { token: viewer, method: "PATCH", body: { status: "approved" } })).data, []);
  assert.equal((await rest("nexa_knowledge_items?id=eq.k3", { token: editor, method: "PATCH", body: { category: "x" } })).data.length, 1);
  for (const token of [viewer, editor]) {
    assert.deepEqual((await rest("nexa_actions", { token })).data, []);
    assert.deepEqual((await rest("nexa_conversation_messages", { token, method: "DELETE" })).data, []);
  }
  assert.match((await rest("nexa_actions", { token: editor, body: { id: "x", tenant_id: "acme", name: "x", kind: "webhook" } })).text, /42501/);
  assert.match((await rest("nexa_conversation_messages", { token: admin, body: { tenant_id: "acme", session_id: randomUUID(), role: "user", text: "x" } })).text, /42501/);
});

test("removing an administrator takes effect at once", async () => {
  s.sql(`delete from nexa_admins where user_id = '${id("e")}'`);
  assert.deepEqual((await rest("nexa_knowledge_items", { token: editor })).data, []);
  s.sql(`insert into nexa_admins values ('acme', '${id("e")}', 'editor')`);
});

test("website import needs an editor or admin of that tenant", async () => {
  const body = { tenantId: "acme", url: "https://page.test/" };
  assert.equal((await fn("nexa-website-ingest", body)).status, 401);
  assert.equal((await fn("nexa-website-ingest", body, { token: PUBLISHABLE })).status, 401);
  for (const token of [customer, viewer, otherAdmin]) assert.equal((await fn("nexa-website-ingest", body, { token })).status, 403);
  assert.deepEqual(await outbound(), []);
  const ok = await fn("nexa-website-ingest", body, { token: editor });
  assert.deepEqual(ok.data, { text: "Visible", sourceUrl: "https://page.test/" });
  assert.equal((await outbound()).length, 1);
});

test("website import refuses internal addresses, also through redirects", async () => {
  s.sql("delete from nexa_rate_limits");
  const bad = ["http://127.0.0.1/", "http://2130706433/", "http://0x7f.1/", "http://169.254.169.254/latest", "http://10.0.0.1/", "http://[::1]/",
    "http://[::ffff:127.0.0.1]/", "http://[fd00::1]/", "http://[2002:7f00:1::]/", "http://internal.test/", "http://mixed.test/", "http://unknown.test/",
    "https://page.test:8080/", "https://a:b@page.test/", "file:///etc/passwd", "not a url"];
  for (const url of bad) {
    s.sql("delete from nexa_rate_limits");
    assert.equal((await fn("nexa-website-ingest", { tenantId: "acme", url }, { token: admin })).status, 400, url);
  }
  assert.deepEqual(await outbound(), []);
  assert.equal((await fn("nexa-website-ingest", { tenantId: "acme", url: "https://page.test/to-internal" }, { token: admin })).status, 400);
  assert.deepEqual((await outbound()).map((c) => c.url), ["https://page.test/to-internal"]);
});

test("webhook actions run on the server and reveal nothing", async () => {
  const body = { tenantId: "acme", actionId: "hook", payload: { a: 1 } };
  assert.equal((await fn("nexa-action", body)).status, 409, "needs confirmation");
  const ok = await fn("nexa-action", { ...body, confirmed: true, url: "https://evil.test/" });
  assert.deepEqual([ok.status, ok.data], [200, { ok: true }]);
  const calls = await outbound();
  assert.deepEqual(calls.map((c) => c.url), ["https://hook.test/SECRET-path"]);
  assert.deepEqual(JSON.parse(calls[0].body), { tenantId: "acme", actionId: "hook", payload: { a: 1 } });

  const refused = [[{ actionId: "link" }, 404], [{ actionId: "nope" }, 404], [{ tenantId: "off" }, 404], [{ actionId: "internal" }, 400],
    [{ payload: { x: "y".repeat(5000) } }, 400], [{ payload: [] }, 400], [{ actionId: "hook&tenant_id=eq.other" }, 404], [{ tenantId: ["acme"] }, 400]];
  for (const [over, status] of refused) {
    const r = await fn("nexa-action", { ...body, confirmed: true, ...over });
    assert.equal(r.status, status, JSON.stringify(over).slice(0, 60));
    assert.doesNotMatch(r.text, /SECRET|\.test/);
  }
  assert.deepEqual(await outbound(), []);
});

test("webhook actions are rate limited", async () => {
  const codes = [];
  for (let i = 0; i < 11; i++) {
    codes.push((await fn("nexa-action", { tenantId: "acme", actionId: "hook", confirmed: true }, { headers: { "x-test-ip": "192.0.2.9" } })).status);
  }
  assert.equal(codes.at(-1), 429);
  await outbound();
});

test("the AI proxy lets the caller choose nothing that costs money, and stops at the daily limit", async () => {
  const evil = { message: "Hours?", locale: "en", provider: { kind: "ollama", endpoint: "http://169.254.169.254", model: "most-expensive" } };
  assert.equal((await fn("nexa-ai-proxy", { ...evil, tenantId: "other" })).status, 403, "off by default");
  assert.equal((await fn("nexa-ai-proxy", { ...evil, tenantId: "nope" })).status, 403);
  assert.equal((await fn("nexa-ai-proxy", { ...evil, tenantId: "acme", message: "x".repeat(1001) })).status, 400);
  assert.deepEqual(await outbound(), []);

  assert.equal((await fn("nexa-ai-proxy", { ...evil, tenantId: "acme" })).data.text, "Nine to six");
  const [c] = await outbound();
  assert.equal(c.url, "https://api.anthropic.com/v1/messages");
  assert.doesNotMatch(c.body, /most-expensive|SECRET/, "caller's model ignored; only approved knowledge sent");

  assert.equal((await fn("nexa-ai-proxy", { ...evil, tenantId: "acme" })).status, 200);
  assert.equal((await fn("nexa-ai-proxy", { ...evil, tenantId: "acme" })).status, 200);
  assert.equal((await fn("nexa-ai-proxy", { ...evil, tenantId: "acme" })).status, 429, "limit is 3 in the seed");
});

test("the real widget store works end to end with visitor rights only", async () => {
  const { WidgetStore } = await load("src/intelligence/widgetStore.ts");
  const w = new WidgetStore({ tenantId: "acme", supabaseUrl: s.url, supabaseAnonKey: PUBLISHABLE });
  const data = await w.load();
  assert.equal(data.knowledge[0].status, "approved");
  assert.equal(data.responseConfig.greetings.en, "Welcome to Acme");
  assert.ok(data.responseConfig.fallback.de, "defaults fill the gaps");
  await w.logTurn("user", "from the widget", { escalate: true });
  assert.equal(s.sql("select count(*) from nexa_conversation_messages where text = 'from the widget'"), "1");
  assert.deepEqual(await w.runWebhook(data.actions.find((a) => a.id === "hook"), {}), { ok: true, message: "Done." });
  await assert.rejects(new WidgetStore({ tenantId: "off", supabaseUrl: s.url, supabaseAnonKey: PUBLISHABLE }).load());
});

test("the real admin store works end to end for a signed-in administrator", async () => {
  const { NexaStore } = await load("src/intelligence/store.ts");
  const { createClient } = await import("@supabase/supabase-js");
  const as = (token) => new NexaStore({ tenantId: "acme", client: createClient(s.url, PUBLISHABLE, { accessToken: async () => token }) });
  const store = as(admin);
  assert.equal(await store.getRole(), "admin");
  assert.equal(await as(customer).getRole(), null);
  const item = { id: "new", tenantId: "acme", question: "q", answer: "a", keywords: [], sourceType: "manual", status: "pending", version: 1,
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  await store.upsertKnowledge([item]);
  await store.upsertKnowledge([{ ...item, status: "approved" }]);
  assert.equal((await store.listKnowledge()).find((k) => k.id === "new").status, "approved");
  await store.deleteKnowledge("new");
  await store.upsertAction({ id: "n", tenantId: "acme", name: { en: "n" }, kind: "link", requiresConfirmation: false, config: { url: "/x" } });
  await store.upsertRule({ id: "n", tenantId: "acme", name: "n", trigger: { kind: "event", eventName: "e" }, animation: "happy", enabled: true });
  const cfg = await store.getResponseConfig();
  await store.setResponseConfig(cfg);
  // Character Studio once saved character/name/brand colour/theme/default
  // language to localStorage only, so a saved change never reached the
  // widget (found on a live trial) — this is the read-modify-write round
  // trip it now does, checked end to end through to what a visitor loads.
  await store.setResponseConfig({
    ...cfg,
    character: "nova",
    assistantName: "Nova",
    brandColor: "#FF8800",
    theme: "dark",
    defaultLanguage: "de",
    position: "bottom-left",
    allowRemoteVoice: true,
  });
  const { WidgetStore: WS } = await load("src/intelligence/widgetStore.ts");
  const published = await new WS({ tenantId: "acme", supabaseUrl: s.url, supabaseAnonKey: PUBLISHABLE }).load();
  assert.equal(published.responseConfig.character, "nova");
  assert.equal(published.responseConfig.assistantName, "Nova");
  assert.equal(published.responseConfig.brandColor, "#FF8800");
  assert.equal(published.responseConfig.theme, "dark");
  assert.equal(published.responseConfig.defaultLanguage, "de");
  assert.equal(published.responseConfig.position, "bottom-left");
  assert.equal(published.responseConfig.allowRemoteVoice, true);
  // Restore, so the widget-store test above keeps seeing the fixture's defaults.
  await store.setResponseConfig(cfg);
  assert.ok((await store.listActions()).length >= 4 && (await store.listRules()).length >= 3);
  assert.ok((await store.listConversationTurns()).some((t) => t.text === "SECRET-chat-acme"));
  assert.equal((await store.callEdgeFunction("nexa-website-ingest", { url: "https://page.test/" })).text, "Visible");
  await assert.rejects(as(customer).callEdgeFunction("nexa-website-ingest", { url: "https://page.test/" }), /Not allowed/);
  await assert.rejects(as(viewer).upsertKnowledge([item]));
});

test("no admin code ships in the public widget, and script links are refused", async () => {
  const code = await bundle("src/widget/embed.ts");
  for (const t of TABLES) assert.ok(!code.includes(t), `${t} found in the widget`);
  const { executeAction } = await load("src/intelligence/actions.ts");
  for (const url of ["javascript:alert(1)", " JavaScript:alert(1)", "data:text/html,x", "vbscript:x"]) {
    for (const kind of ["navigate", "link"]) assert.equal((await executeAction({ kind, config: { url } })).ok, false, url);
  }
  assert.equal((await executeAction({ kind: "link", config: { url: "https://acme.example/" } })).ok, true);
});

// Last: it removes NEXA.
test("the rollback removes NEXA completely and leaves the host as it was", () => {
  s.file(join(root, "supabase/rollback/0001_init.rollback.sql"));
  assert.equal(s.sql("select count(*) from pg_class where relname like '%nexa%'"), "0");
  assert.equal(s.sql("select count(*) from pg_proc where proname like '%nexa%'"), "0");
  assert.equal(s.hostState(), s.hostBefore);
});
