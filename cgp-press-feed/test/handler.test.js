import { test } from "node:test";
import assert from "node:assert/strict";
import handler from "../api/press-releases.js";

function rss(n) {
  let items = "";
  for (let i = 1; i <= n; i++) {
    items += `<item><title>Release ${i}</title><link>https://ir.central.com/r/${i}</link><pubDate>Mon, ${10 + i} Nov 2026 12:00:00 GMT</pubDate></item>`;
  }
  return `<rss><channel>${items}</channel></rss>`;
}

function mockRes() {
  return {
    headers: {}, statusCode: 0, body: undefined,
    setHeader(k, v) { this.headers[k.toLowerCase()] = v; },
    status(c) { this.statusCode = c; return this; },
    json(b) { this.body = b; return this; },
    end() { return this; },
  };
}

test("returns the 3 newest by default with CORS for central.com", async () => {
  globalThis.fetch = async () => ({ ok: true, text: async () => rss(5) });
  const res = mockRes();
  await handler({ method: "GET", query: {}, headers: { origin: "https://www.central.com" } }, res);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body.items.map((i) => i.title), ["Release 5", "Release 4", "Release 3"]);
  assert.equal(res.headers["access-control-allow-origin"], "https://www.central.com");
  assert.match(res.headers["cache-control"], /s-maxage=3600/);
});

test("no CORS header for other sites", async () => {
  globalThis.fetch = async () => ({ ok: true, text: async () => rss(2) });
  const res = mockRes();
  await handler({ method: "GET", query: {}, headers: { origin: "https://example.com" } }, res);
  assert.equal(res.headers["access-control-allow-origin"], undefined);
});

test("limit is capped at 10", async () => {
  globalThis.fetch = async () => ({ ok: true, text: async () => rss(15) });
  const res = mockRes();
  await handler({ method: "GET", query: { limit: "50" }, headers: {} }, res);
  assert.equal(res.body.items.length, 10);
});

test("returns 502 with an empty list when the feed is down", async () => {
  globalThis.fetch = async () => ({ ok: false, status: 503, text: async () => "" });
  const res = mockRes();
  await handler({ method: "GET", query: {}, headers: {} }, res);
  assert.equal(res.statusCode, 502);
  assert.deepEqual(res.body.items, []);
});
