import { test } from "node:test";
import assert from "node:assert/strict";
import {
  selectSolanaRequirement,
  SolanaGuardError,
  SOLANA_NETWORK,
  USDC_MINT,
  BIQ_PAY_TO,
  BIQ_FEE_PAYER,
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

test("refuses missing or duplicated Solana options", () => {
  assert.throws(() => selectSolanaRequirement([]), SolanaGuardError);
  assert.throws(() => selectSolanaRequirement([good(), good()]), SolanaGuardError);
  assert.throws(() => selectSolanaRequirement(null), SolanaGuardError);
});
