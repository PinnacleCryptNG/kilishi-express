import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { steadyFetch } from "../src/lib/steady-fetch.ts";

const real = globalThis.fetch;
afterEach(() => void (globalThis.fetch = real));
const base = "https://shop.test/rest/v1/rpc/";
const failure = (code: string) => new TypeError("fetch failed", { cause: Object.assign(new Error(code), { code }) });

function flaky(fails: number, code: string) {
  const seen = { calls: 0 };
  globalThis.fetch = async () => {
    seen.calls++;
    if (seen.calls <= fails) throw failure(code);
    return new Response("ok");
  };
  return seen;
}

test("a lookup survives two dropped connections, then gives up", async () => {
  const twice = flaky(2, "ECONNRESET");
  assert.equal(await (await steadyFetch(base + "staff_order", { method: "POST" })).text(), "ok");
  assert.equal(twice.calls, 3);
  const always = flaky(99, "ECONNRESET");
  await assert.rejects(steadyFetch(base + "staff_order", { method: "POST" }));
  assert.equal(always.calls, 3);
});

test("a change that may have arrived is never sent twice", async () => {
  for (const name of ["staff_set_paid", "shop_create_order", "staff_order_extra"]) {
    const seen = flaky(1, "ECONNRESET");
    await assert.rejects(steadyFetch(base + name, { method: "POST" }));
    assert.equal(seen.calls, 1, name);
  }
});

test("a change that never left is sent again", async () => {
  const seen = flaky(1, "UND_ERR_CONNECT_TIMEOUT");
  assert.equal((await steadyFetch(base + "staff_set_paid", { method: "POST" })).status, 200);
  assert.equal(seen.calls, 2);
});

test("a lookup that hangs is dropped and tried again", async () => {
  let calls = 0;
  globalThis.fetch = (_url, init) => {
    if (++calls > 1) return Promise.resolve(new Response("ok"));
    return new Promise((_, no) => init!.signal!.addEventListener("abort", () => no(init!.signal!.reason)));
  };
  const alive = setTimeout(() => {}, 2_000);
  assert.equal((await steadyFetch(base + "shop_catalogue", { method: "POST" }, 40)).status, 200);
  clearTimeout(alive);
  assert.equal(calls, 2);
});
