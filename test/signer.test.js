import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../signer.html", import.meta.url), "utf8");

test("signer button stays bright and readable, never faded dark", () => {
  assert.match(html, /background:#7c6cff;color:#fff/);
  assert.match(html, /button:disabled\{[^}]*color:#fff;opacity:\.85\}/);
  assert.doesNotMatch(html, /button:disabled\{opacity:\.5\}/);
  assert.match(html, /min-height:60px/);
  assert.match(html, /touch-action:manipulation/);
});

test("connect() runs before any awaited fetch inside the tap handler", () => {
  const handler = html.slice(html.indexOf("btn.onclick"));
  const connectAt = handler.indexOf("provider.connect()");
  const challengeAt = handler.indexOf("loadChallenge()");
  assert.ok(connectAt > -1 && challengeAt > -1);
  assert.ok(connectAt < challengeAt, "connect must precede challenge fetch");
});

test("challenge is preloaded on page load and connect has a timeout", () => {
  assert.match(html, /loadChallenge\(\)\.then/);
  assert.match(html, /Popup koneksi Phantom tidak muncul 25 detik/);
  // Button is re-enabled with its original label after any error.
  assert.match(html, /btn\.disabled = false;\s+btn\.textContent = "Hubungkan Phantom & bayar US\$0,01";/);
});

test("amount guard unchanged: exactly 10000 atomic USDC", () => {
  assert.match(html, /AMOUNT_ATOMIC = "10000"/);
  assert.match(html, /COMPUTE_UNIT_PRICE_MICROLAMPORTS = 1/);
});
