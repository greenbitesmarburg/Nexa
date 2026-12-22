// Starts a throwaway copy of the parts of Supabase that NEXA relies on: a real
// Postgres, a real PostgREST and the real edge functions in Deno, behind a
// small gateway that handles API keys the way Supabase's does.
// Nothing here connects to a live project.
import { execFileSync, spawn } from "node:child_process";
import { createHash, generateKeyPairSync, sign, verify } from "node:crypto";
import { chownSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import http from "node:http";
import net from "node:net";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
export const root = join(here, "../..");
const b64 = (v) => Buffer.from(typeof v === "string" ? v : JSON.stringify(v)).toString("base64url");
const freePort = () =>
  new Promise((done) => {
    const s = net.createServer().listen(0, "127.0.0.1", () => {
      const { port } = s.address();
      s.close(() => done(port));
    });
  });

export const PUBLISHABLE = "sb_publishable_test";
const SECRET = "sb_secret_test";

// Asymmetric key, like Supabase's current JWT signing keys: PostgREST only gets the public half.
const { publicKey, privateKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
export function jwt(claims, key = privateKey) {
  const now = Math.floor(Date.now() / 1000);
  const data = `${b64({ alg: "ES256", typ: "JWT", kid: "k" })}.${b64({ iat: now, exp: now + 600, ...claims })}`;
  return `${data}.${sign("sha256", Buffer.from(data), { key, dsaEncoding: "ieee-p1363" }).toString("base64url")}`;
}

async function postgrestBinary() {
  if (process.env.POSTGREST_BIN) return process.env.POSTGREST_BIN;
  if (process.platform !== "linux" || process.arch !== "x64") throw new Error("Set POSTGREST_BIN to a PostgREST 13 binary");
  const dir = join(root, "node_modules/.cache/nexa-postgrest-13.0.7");
  if (!existsSync(join(dir, "postgrest"))) {
    const res = await fetch("https://github.com/PostgREST/postgrest/releases/download/v13.0.7/postgrest-v13.0.7-linux-static-x86-64.tar.xz");
    const file = Buffer.from(await res.arrayBuffer());
    if (createHash("sha256").update(file).digest("hex") !== "4153f81ccc40e7b735edc89cd84b49da25ba27eb37d57c7f6a82c9005a0b762b") throw new Error("PostgREST download does not match its checksum");
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "p.tar.xz"), file);
    execFileSync("tar", ["xf", "p.tar.xz"], { cwd: dir });
  }
  return join(dir, "postgrest");
}

export async function startStack() {
  const debian = "/usr/lib/postgresql";
  const bin = existsSync(debian)
    ? join(debian, readdirSync(debian).sort((a, b) => b - a)[0], "bin")
    : execFileSync("pg_config", ["--bindir"]).toString().trim();
  // Postgres refuses to run as root, so switch to its own user there.
  const asRoot = process.getuid() === 0;
  const ids = asRoot ? { uid: +execFileSync("id", ["-u", "postgres"]), gid: +execFileSync("id", ["-g", "postgres"]) } : {};
  const dir = mkdtempSync(join(tmpdir(), "nexa-sec-"));
  if (asRoot) chownSync(dir, ids.uid, ids.gid);
  const [pgPort, restPort, fnPort, port] = [await freePort(), await freePort(), await freePort(), await freePort()];
  const children = [];
  let gateway;
  const stop = () => {
    gateway?.close();
    gateway?.closeAllConnections();
    // Whole process groups, because npx leaves Deno running when only npx is stopped.
    for (const c of children) {
      try {
        process.kill(-c.pid, "SIGTERM");
      } catch {}
    }
    try {
      execFileSync(join(bin, "pg_ctl"), ["-D", join(dir, "db"), "-m", "immediate", "stop"], { ...ids, cwd: dir, stdio: "ignore" });
    } catch {}
    rmSync(dir, { recursive: true, force: true });
  };

  try {
    const pg = (cmd, args) => execFileSync(join(bin, cmd), args, { ...ids, cwd: dir, stdio: ["ignore", "ignore", "inherit"] });
    pg("initdb", ["-D", join(dir, "db"), "-A", "trust", "-U", "postgres", "--no-sync"]);
    pg("pg_ctl", ["-D", join(dir, "db"), "-w", "-l", join(dir, "log"), "-o", `-p ${pgPort} -k ${dir} -c listen_addresses=127.0.0.1 -c fsync=off`, "start"]);
    const psql = (args, input) =>
      execFileSync(join(bin, "psql"), ["-h", "127.0.0.1", "-p", pgPort, "-U", "postgres", "-qAtX", "-v", "ON_ERROR_STOP=1", ...args], { input }).toString().trim();
    const sql = (q) => psql(["-c", q]);
    const file = (path) => psql(readFileSync(path, "utf8").includes("\nbegin;") ? [] : ["-1"], readFileSync(path));

    // Everything about the host's side that NEXA must leave exactly as it was.
    const hostState = () =>
      sql(`select 'table '||relname||' '||coalesce(relacl::text,'')||' '||relrowsecurity from pg_class c join pg_namespace n on n.oid=relnamespace
             where nspname in ('public','auth') and relname not like '%nexa_%' and relname not like 'pg_%'
           union all select 'policy '||tablename||policyname||roles::text||cmd||coalesce(qual,'')||coalesce(with_check,'') from pg_policies where tablename not like 'nexa_%'
           union all select 'function '||proname||coalesce(proacl::text,'') from pg_proc p join pg_namespace n on n.oid=pronamespace where nspname in ('public','auth') and proname not like 'nexa_%'
           union all select 'default '||defaclacl::text from pg_default_acl
           union all select 'extension '||extname from pg_extension
           union all select 'rows '||count(*) from public.site_orders order by 1`);

    file(join(here, "host-fixture.sql"));
    const hostBefore = hostState();
    file(join(root, "supabase/migrations/0001_init.sql"));
    file(join(root, "supabase/migrations/0002_localized_action_names.sql"));
    file(join(root, "supabase/migrations/0003_widget_appearance_config.sql"));
    file(join(here, "seed.sql"));

    const run = (cmd, args, env) => {
      const c = spawn(cmd, args, { env: { ...process.env, ...env }, stdio: ["ignore", "ignore", "pipe"], detached: true });
      let err = "";
      c.stderr.on("data", (d) => (err += d));
      c.on("exit", (code) => code && console.error(`${cmd} exited with ${code}\n${err}`));
      children.push(c);
    };
    run(await postgrestBinary(), [], {
      PGRST_DB_URI: `postgres://authenticator@127.0.0.1:${pgPort}/postgres`,
      PGRST_DB_SCHEMAS: "public",
      PGRST_DB_ANON_ROLE: "anon",
      PGRST_SERVER_HOST: "127.0.0.1",
      PGRST_SERVER_PORT: String(restPort),
      PGRST_JWT_SECRET: JSON.stringify({ keys: [{ ...publicKey.export({ format: "jwk" }), alg: "ES256", kid: "k", use: "sig" }] }),
    });
    const [denoCmd, denoArgs] = process.env.DENO_BIN ? [process.env.DENO_BIN, []] : ["npx", ["-y", "deno@2.9.9"]];
    run(denoCmd, [...denoArgs, "run", "--no-config", "--no-lock", "-A", join(here, "functions-harness.ts")], {
      PORT: String(fnPort),
      GATEWAY_PORT: String(port),
      SUPABASE_URL: `http://127.0.0.1:${port}`,
      SUPABASE_SECRET_KEYS: JSON.stringify({ default: SECRET }),
      ANTHROPIC_API_KEY: "test-provider-key",
      NO_COLOR: "1",
    });

    gateway = http.createServer(async (req, res) => {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const send = (status, body) => res.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(body));
      const headers = { ...req.headers };
      // Like Cloudflare in front of Supabase: the caller can't choose these.
      const ip = headers["x-test-ip"] ?? "198.51.100.1";
      headers["cf-connecting-ip"] = ip;
      headers["x-forwarded-for"] = [req.headers["x-forwarded-for"], ip].filter(Boolean).join(", ");
      delete headers.host;
      delete headers["content-length"];
      delete headers.connection;
      let target;
      if (req.url.startsWith("/functions/v1/")) target = `http://127.0.0.1:${fnPort}/${req.url.slice(14)}`;
      else {
        const role = { [PUBLISHABLE]: "anon", [SECRET]: "service_role" }[headers.apikey];
        if (!role) return send(401, { message: "Invalid API key" });
        const token = headers.authorization?.replace("Bearer ", "");
        if (req.url === "/auth/v1/user") {
          const [h, p, s] = (token ?? "").split(".");
          const ok = s && verify("sha256", Buffer.from(`${h}.${p}`), { key: publicKey, dsaEncoding: "ieee-p1363" }, Buffer.from(s, "base64url"));
          const claims = ok && JSON.parse(Buffer.from(p, "base64url"));
          return claims?.sub ? send(200, { id: claims.sub }) : send(401, { message: "invalid JWT" });
        }
        if (!token || token === headers.apikey) headers.authorization = `Bearer ${jwt({ role })}`;
        target = `http://127.0.0.1:${restPort}${req.url.replace("/rest/v1", "")}`;
      }
      try {
        const r = await fetch(target, { method: req.method, headers, body: chunks.length ? Buffer.concat(chunks) : undefined });
        res.writeHead(r.status, { "content-type": r.headers.get("content-type") ?? "text/plain" }).end(Buffer.from(await r.arrayBuffer()));
      } catch (e) {
        send(503, { message: String(e) });
      }
    });
    await new Promise((done) => gateway.listen(port, "127.0.0.1", done));

    const url = `http://127.0.0.1:${port}`;
    for (const path of ["/rest/v1/site_posts", "/functions/v1/__calls"]) {
      for (let i = 0; ; i++) {
        const r = await fetch(url + path, { headers: { apikey: PUBLISHABLE } });
        if (r.ok) break;
        if (i > 300) throw new Error(`${path} did not start: ${await r.text()}`);
        await new Promise((done) => setTimeout(done, 200));
      }
    }
    return { url, sql, file, hostState, hostBefore, stop };
  } catch (e) {
    stop();
    throw e;
  }
}
