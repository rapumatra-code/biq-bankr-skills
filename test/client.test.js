import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createBiqClient,
  digestBrief,
  assertAllowedUrl,
  assertWithinCap,
  SpendCapError,
  PaymentRequiredError,
  BiqApiError,
} from "../src/client.js";

const okJson = (body) => async () => ({
  ok: true,
  status: 200,
  json: async () => body,
});

test("getMarketBrief returns parsed JSON", async () => {
  const client = createBiqClient({ fetchImpl: okJson({ headline: "BTC flat" }) });
  assert.deepEqual(await client.getMarketBrief(), { headline: "BTC flat" });
});

test("cap below price refuses before any request", async () => {
  let called = 0;
  const client = createBiqClient({
    fetchImpl: async () => { called++; throw new Error("should not run"); },
    maxSpendUsd: 0.001,
  });
  await assert.rejects(() => client.getMarketBrief(), SpendCapError);
  assert.equal(called, 0);
});

test("402 surfaces as PaymentRequiredError and is not retried", async () => {
  let called = 0;
  const client = createBiqClient({
    fetchImpl: async () => { called++; return { ok: false, status: 402 }; },
  });
  await assert.rejects(() => client.getMarketBrief(), PaymentRequiredError);
  assert.equal(called, 1);
});

test("network failure is not retried (double-charge guard)", async () => {
  let called = 0;
  const client = createBiqClient({
    fetchImpl: async () => { called++; throw new Error("socket reset"); },
  });
  await assert.rejects(() => client.getMarketBrief(), BiqApiError);
  assert.equal(called, 1);
});

test("non-official host is refused", () => {
  assert.throws(() => assertAllowedUrl("https://evil.example/api"), BiqApiError);
  assert.throws(() => assertAllowedUrl("http://www.blockchainiq.co/api"), BiqApiError);
});

test("assertWithinCap rejects non-positive values", () => {
  assert.throws(() => assertWithinCap(0, 1), SpendCapError);
  assert.throws(() => assertWithinCap(0.01, 0), SpendCapError);
});

test("digestBrief extracts headline, sentiment, risks", () => {
  const out = digestBrief({
    headline: "ETH range-bound",
    sentiment: "neutral",
    risks: ["CPI print", "unlock"],
  });
  assert.match(out, /ETH range-bound/);
  assert.match(out, /Sentiment: neutral/);
  assert.match(out, /CPI print/);
});

test("digestBrief handles empty payload", () => {
  assert.equal(digestBrief(null), "Empty brief.");
});
