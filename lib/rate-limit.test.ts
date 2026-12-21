// Run with: node --test lib/rate-limit.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { clientIp, createRateLimiter } from "./rate-limit.ts";

test("allows up to the limit, then blocks until the window ends", () => {
  let t = 0;
  const allow = createRateLimiter(3, 1000, () => t);
  assert.deepEqual([allow("a"), allow("a"), allow("a"), allow("a")], [true, true, true, false]);
  t = 999;
  assert.equal(allow("a"), false);
  t = 1000;
  assert.equal(allow("a"), true);
});

test("each visitor is counted separately", () => {
  const allow = createRateLimiter(1, 1000, () => 0);
  assert.equal(allow("a"), true);
  assert.equal(allow("b"), true);
  assert.equal(allow("a"), false);
});

test("reads the first forwarded address", () => {
  assert.equal(clientIp(new Headers({ "x-forwarded-for": "1.2.3.4, 10.0.0.1" })), "1.2.3.4");
  assert.equal(clientIp(new Headers()), "unknown");
});
