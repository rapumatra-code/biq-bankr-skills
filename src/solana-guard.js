// Hard guard for the Solana Phantom signer path.
//
// The signer page fetches the live x402 challenge, then validates the
// Solana option against these pinned values before Phantom is ever asked
// to sign. Anything else is refused: wrong scheme, wrong network, wrong
// amount, wrong mint, wrong recipient, wrong fee payer. Verified against
// the live challenge on 2026-12-12.

export const SOLANA_NETWORK = "solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp"; // mainnet
export const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
export const BIQ_PAY_TO = "HJF8qQWbgwHM3yzVSnsGDupTaZ2mfpjwwyzUfgqwvZUu";
export const BIQ_FEE_PAYER = "BENrLoUbndxoNMUS5JXApGMtNykLjFXXixMtpDwDR9SP";
export const AMOUNT_ATOMIC = "10000"; // exactly $0.01 USDC (6 decimals)
export const USDC_DECIMALS = 6;
// Facilitator compute-budget caps (older @x402/svm / PayAI facilitators):
// SetComputeUnitLimit <= 60000 and SetComputeUnitPrice <= 5 microLamports.
// The official exact client defaults are 20000 units and 1 microLamport.
// A price of 1000 microLamports was rejected with HTTP 402 on 2026-12-12
// (no funds moved), so stay at the official defaults.
export const COMPUTE_UNIT_LIMIT = 20000;
export const COMPUTE_UNIT_PRICE_MICROLAMPORTS = 1;

export class SolanaGuardError extends Error {}

/** Pick and validate the Solana exact option from a 402 accepts list. */
export function selectSolanaRequirement(accepts) {
  if (!Array.isArray(accepts)) {
    throw new SolanaGuardError("Challenge has no accepts list; refusing to sign.");
  }
  const sol = accepts.filter((a) => a && a.network === SOLANA_NETWORK);
  if (sol.length !== 1) {
    throw new SolanaGuardError(
      `Expected exactly 1 Solana mainnet option, got ${sol.length}; refusing to sign.`
    );
  }
  const r = sol[0];
  const checks = [
    ["scheme", r.scheme, "exact"],
    ["amount", String(r.amount), AMOUNT_ATOMIC],
    ["asset (USDC mint)", r.asset, USDC_MINT],
    ["payTo", r.payTo, BIQ_PAY_TO],
    ["extra.feePayer", r.extra?.feePayer, BIQ_FEE_PAYER],
  ];
  for (const [field, got, want] of checks) {
    if (got !== want) {
      throw new SolanaGuardError(
        `Challenge ${field} is ${got}, expected ${want}; refusing to sign.`
      );
    }
  }
  return r;
}
