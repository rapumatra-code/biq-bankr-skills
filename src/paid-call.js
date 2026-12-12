// One paid call to the Blockchain IQ market brief ($0.01 USDC on Base).
//
// Usage:
//   PRIVATE_KEY=0x... npm run paid-call
//
// The key is read from the environment only, never logged, never stored.
// maxValue caps the x402 authorization at exactly $0.01 (10000 atomic USDC),
// so even a mispriced challenge cannot charge more.
import { privateKeyToAccount } from "viem/accounts";
import { wrapFetchWithPayment } from "x402-fetch";
import { createBiqClient, digestBrief } from "./client.js";

const key = process.env.PRIVATE_KEY;
if (!key) {
  console.error("Set PRIVATE_KEY (Base wallet holding >= $0.01 USDC).");
  process.exit(1);
}

const account = privateKeyToAccount(key);
const fetchWithPayment = wrapFetchWithPayment(fetch, account, BigInt(10_000));
const client = createBiqClient({ fetchImpl: fetchWithPayment, maxSpendUsd: 0.01 });

const brief = await client.getMarketBrief();
console.log(digestBrief(brief));
console.log("\nRaw brief:", JSON.stringify(brief, null, 2));
