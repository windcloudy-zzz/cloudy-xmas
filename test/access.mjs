import test from "node:test";
import { strict as check } from "node:assert";
import { getPlatformProxy } from "wrangler";
import worker from "../src/worker.ts";

test("Return visits, old visitors, interrupted cookies and private access-code recovery", async t => {
  const runtime = await getPlatformProxy({ persist: false, remoteBindings: false, configPath: "wrangler.jsonc" });
  t.after(() => runtime.dispose());
  const origin = "https://winter.example";
  async function call(path = "wishes", cookies = "", body, method = body ? "POST" : "GET", extra = {}) {
    const headers = { Origin: origin, "Sec-Fetch-Site": "same-origin", Cookie: cookies, ...extra };
    if (body) Object.assign(headers, { "Content-Type": "application/json", "X-Christmas-Tree": "wish" });
    const res = await worker.fetch(new Request(origin + "/api/" + path, {
      method, headers, body: body ? JSON.stringify(body) : undefined,
    }), runtime.env);
    const data = await res.json();
    check(res.headers.get("Cache-Control").includes("no-store"));
    const set = res.headers.getSetCookie();
    const cookie = set.map(c => c.split(";")[0]).join("; ");
    return { status: res.status, data, set, cookie };
  }
  const firstVisit = await call();
  check.equal(firstVisit.set.length, 1);
  check(firstVisit.cookie.startsWith("__Host-tree_visit="));
  const draft = { name: "Returning friend", message: "祝你圣诞快乐！", ornament: "cloud" };
  const contributed = await call("wishes", firstVisit.cookie, draft);
  check.equal(contributed.status, 200);
  check.equal(contributed.set.length, 2);
  for (const c of contributed.set) {
    check(c.includes("Max-Age=31536000"));
    check(c.includes("Expires="));
    check(c.includes("Secure; HttpOnly; SameSite=Lax"));
    check(!c.includes("Domain="));
  }
  const owner = contributed.data.mine;
  check.equal(typeof owner, "number");
  // A fresh client can restore the serialized persistent cookies without POSTing.
  const reopened = await call("wishes", String(contributed.cookie));
  check.deepEqual(reopened.data, contributed.data);
  const legacy = await call("wishes", firstVisit.cookie);
  check.deepEqual(legacy.data, contributed.data);
  check.equal(legacy.set.length, 2);
  const fallback = contributed.cookie.split("; ").find(c => c.startsWith("__Host-tree_pass="));
  check.deepEqual((await call("wishes", fallback)).data, contributed.data);
  const outsider = await call();
  check.equal(outsider.data.mine, null);
  check.deepEqual(outsider.data.items, [{ id: owner, ornament: "cloud" }]);
  check.deepEqual((await call("wishes", outsider.cookie + "; " + fallback)).data, contributed.data);
  check.equal((await call("access", outsider.cookie)).status, 403);
  const proof = await call("access", contributed.cookie);
  check.match(proof.data.code, /^CLOUDY-(?:[0-9a-f]{8}-){7}[0-9a-f]{8}$/);
  // An invalid code cannot create a wish, reset an existing identity or reveal text.
  for (const code of [draft.name, String(owner), "CLOUDY-" + "0".repeat(64), "x".repeat(121)]) {
    const invalid = await call("access", contributed.cookie, { code });
    check.equal(invalid.status, 403);
    check.deepEqual(invalid.data, { error: 403 });
    check.equal(invalid.set.length, 0);
  }
  const recovered = await call("access", "", { code: proof.data.code.toUpperCase() });
  check.equal(recovered.status, 200);
  check.deepEqual(recovered.data, contributed.data);
  check.deepEqual((await call("wishes", recovered.cookie)).data, contributed.data);
  check.equal((await call("wishes", recovered.cookie, draft)).data.items.length, 1);
  const edited = await call("wishes", recovered.cookie, { ...draft, message: "Still the same friend." }, "PATCH");
  check.equal(edited.data.mine, owner);
  check.equal(edited.data.items.length, 1);
  check.equal(edited.data.items[0].message, "Still the same friend.");
  const crossSite = await call("access", "", { code: proof.data.code }, "POST", { Origin: "https://another.example" });
  check.equal(crossSite.status, 403);
  check.equal((await call("access", recovered.cookie, undefined, "PATCH")).status, 405);
  check.equal((await call()).data.items.length, 1);
});
