import { test } from "node:test";
import assert from "node:assert/strict";
import {
  selectSolanaRequirement,
  SolanaGuardError,
  SOLANA_NETWORK,
  USDC_MINT,
  BIQ_PAY_TO,
  BIQ_FEE_PAYER,
  COMPUTE_UNIT_LIMIT,
  COMPUTE_UNIT_PRICE_MICROLAMPORTS,
} from "../src/solana-guard.js";

const good = () => ({
  scheme: "exact",
  network: SOLANA_NETWORK,
  amount: "10000",
  asset: USDC_MINT,
  payTo: BIQ_PAY_TO,
  maxTimeoutSeconds: 300,
  extra: { feePayer: BIQ_FEE_PAYER },
});

test("accepts the exact official Solana requirement", () => {
  const r = selectSolanaRequirement([
    { scheme: "exact", network: "eip155:8453", amount: "10000" },
    good(),
  ]);
  assert.equal(r.payTo, BIQ_PAY_TO);
});

test("refuses any amount other than exactly $0.01", () => {
  for (const amount of ["9999", "10001", "1000000", "0"]) {
    assert.throws(
      () => selectSolanaRequirement([{ ...good(), amount }]),
      SolanaGuardError
    );
  }
});

test("refuses wrong recipient, mint, fee payer, or scheme", () => {
  const bad = [
    { ...good(), payTo: "11111111111111111111111111111111" },
    { ...good(), asset: "So11111111111111111111111111111111111111112" },
    { ...good(), extra: { feePayer: "11111111111111111111111111111111" } },
    { ...good(), extra: {} },
    { ...good(), scheme: "upto" },
  ];
  for (const b of bad) {
    assert.throws(() => selectSolanaRequirement([b]), SolanaGuardError);
  }
});

test("compute budget stays within facilitator caps", () => {
  // Older @x402/svm facilitators reject price > 5 microLamports and
  // limit > 60000 units; official client defaults are 1 and 20000.
  assert.ok(COMPUTE_UNIT_PRICE_MICROLAMPORTS <= 5);
  assert.ok(COMPUTE_UNIT_LIMIT <= 60000);
  assert.equal(COMPUTE_UNIT_PRICE_MICROLAMPORTS, 1);
  assert.equal(COMPUTE_UNIT_LIMIT, 20000);
});

test("refuses missing or duplicated Solana options", () => {
  assert.throws(() => selectSolanaRequirement([]), SolanaGuardError);
  assert.throws(() => selectSolanaRequirement([good(), good()]), SolanaGuardError);
  assert.throws(() => selectSolanaRequirement(null), SolanaGuardError);
});
