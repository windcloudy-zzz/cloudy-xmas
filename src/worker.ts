import { readDraft } from "./christmas.ts";

type Statement = {
  bind(...values: (string | number)[]): Statement;
  run(): Promise<{meta: {changes: number}}>;
  first(): Promise<{id: number} | null>;
  all(): Promise<{results: unknown[]}>;
};
type Env = {
  DB: {prepare(query: string): Statement};
  ASSETS: {fetch(request: Request): Promise<Response>};
};
const table = `CREATE TABLE IF NOT EXISTS wishes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  writer TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  message TEXT NOT NULL,
  ornament TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
)`;
let initialized = false;
const utf8 = new TextEncoder();
const hex = (bytes: Uint8Array) => Array.from(bytes, n => n.toString(16).padStart(2, "0")).join("");
const cookie = "__Host-tree_visit";
const authorCookie = "__Host-tree_pass";
const limit = 8192;

const validKey = (value: unknown): value is string => typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
const writerFor = async (key: string) => hex(new Uint8Array(await crypto.subtle.digest("SHA-256", utf8.encode(key))));
function remember(headers: Headers, key: string, contributed: boolean) {
  const expiry = new Date(Date.now() + 31536000000).toUTCString();
  const options = "; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=31536000; Expires=" + expiry;
  headers.append("Set-Cookie", cookie + "=" + key + options);
  // Only a confirmed contributor receives this second cookie. An overlapping
  // first visit in another tab must not replace the contributor's identity.
  if (contributed) headers.append("Set-Cookie", authorCookie + "=" + key + options);
}

async function readSmallJson(req: Request) {
  if (!req.body || Number(req.headers.get("Content-Length")) > limit) return null;
  const reader = req.body.getReader();
  const buf = new Uint8Array(limit);
  let length = 0;
  for (;;) {
    const part = await reader.read();
    if (part.done) break;
    if (length + part.value.length > limit) {
      await reader.cancel();
      return null;
    }
    buf.set(part.value, length);
    length += part.value.length;
  }
  return JSON.parse(new TextDecoder().decode(buf.subarray(0, length)));
}

async function wishes(req: Request, env: Env, access = false) {
  const headers = new Headers({
    "Cache-Control": "private, no-store",
    "Vary": "Cookie",
    "X-Content-Type-Options": "nosniff",
    "Cross-Origin-Resource-Policy": "same-origin"
  });
  const reply = (body: unknown, status = 200) => Response.json(body, {status, headers});
  const fail = (status: number) => reply({error: status}, status);
  const { method } = req;
  if (!(access ? ["GET", "POST"] : ["GET", "POST", "PATCH"]).includes(method)) {
    headers.set("Allow", access ? "GET, POST" : "GET, POST, PATCH");
    return fail(405);
  }
  const origin = req.headers.get("Origin");
  const site = req.headers.get("Sec-Fetch-Site");
  if ((origin && origin !== new URL(req.url).origin) ||
      (site && site !== "same-origin" && site !== "none")) return fail(403);
  if (method !== "GET" && (req.headers.get("X-Christmas-Tree") !== "wish" ||
      req.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase() !== "application/json"))
    return fail(403);
  const cookies = (req.headers.get("Cookie") ?? "").split(";").map(part => part.trim());
  const readCookie = (name: string) => cookies.find(part => part.startsWith(name + "="))?.slice(name.length + 1);
  let key = readCookie(cookie);
  let returned: string | undefined;
  if (access && method === "POST") {
    const body = await readSmallJson(req).catch(() => null);
    if (!body || typeof body.code !== "string" || body.code.length > 120) return fail(403);
    returned = body.code.trim().replace(/^CLOUDY-/i, "").replace(/[-\s]/g, "").toLowerCase();
    if (!validKey(returned)) return fail(403);
    key = returned;
  }
  if (!validKey(key)) {
    if (method !== "GET") return fail(401);
    key = hex(crypto.getRandomValues(new Uint8Array(32)));
  }
  const db = env.DB;
  if (!initialized) {
    await db.prepare(table).run();
    initialized = true;
  }
  let writer = await writerFor(key);
  const savedKey = readCookie(authorCookie);
  if (!returned && validKey(savedKey) && savedKey !== key) {
    const savedWriter = await writerFor(savedKey);
    if (await db.prepare("SELECT id FROM wishes WHERE writer=?").bind(savedWriter).first()) {
      key = savedKey;
      writer = savedWriter;
    }
  }
  if (!access && method !== "GET") {
    const draft = readDraft(await readSmallJson(req).catch(() => null));
    if (!draft) return fail(400);
    const {name, message, ornament} = draft;
    if (method === "POST") {
      // Repeating a timed-out request never adds a second ornament.
      await db.prepare("INSERT INTO wishes (writer, name, message, ornament) VALUES (?, ?, ?, ?) ON CONFLICT(writer) DO NOTHING")
        .bind(writer, name, message, ornament).run();
    } else {
      const result = await db.prepare("UPDATE wishes SET name=?, message=?, ornament=? WHERE writer=?")
        .bind(name, message, ornament, writer).run();
      if (!result.meta.changes) return fail(403);
    }
  }
  // Never select text or names for visitors who have not contributed.
  const mine = await db.prepare("SELECT id FROM wishes WHERE writer=?").bind(writer).first();
  if (access && !mine) return fail(403);
  remember(headers, key, !!mine);
  if (access && method === "GET")
    return reply({ code: "CLOUDY-" + key.match(/.{8}/g)!.join("-") });
  const {results} = await db.prepare(mine
    ? "SELECT id, ornament, name, message FROM wishes ORDER BY id"
    : "SELECT id, ornament FROM wishes ORDER BY id"
  ).all();
  return reply({ mine: mine?.id ?? null, items: results });
}

export default {
  async fetch(request: Request, env: Env) {
    const {pathname} = new URL(request.url);
    if (pathname === "/api/wishes" || pathname === "/api/access") {
      try {
        return await wishes(request, env, pathname === "/api/access");
      } catch {
        return Response.json({error: 503}, {status: 503, headers: {"Cache-Control":"no-store"}});
      }
    }
    if (pathname.startsWith("/api/")) return new Response("Not found", {status:404});
    return env.ASSETS.fetch(request);
  }
};
