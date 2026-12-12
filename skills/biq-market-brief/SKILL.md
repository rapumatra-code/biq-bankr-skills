---
name: biq-market-brief
description: Fetch the Blockchain IQ market brief (x402, $0.01 USDC) and summarize headline, sentiment, and top risks before any trading decision.
tags: [blockchain-iq, x402, market-data, usdc]
version: 1
visibility: public
---

# Blockchain IQ Market Brief

Use when the user asks what the market is doing, wants a pre-trade read, or
asks for today's crypto brief.

## Steps

1. Confirm the spend: this skill makes ONE paid call costing $0.01 USDC.
   Never loop it. Never retry automatically — a retry can double-charge.
2. Run the paid call from this package:

   ```bash
   PRIVATE_KEY=0x... npm run paid-call
   ```

   The key comes from the environment only. Never ask the user to paste a
   private key into chat; if it is not set, stop and say so.
3. Report the digest: headline, sentiment, top risks. Quote the data; do
   not invent numbers the brief did not contain.
4. If the call returns HTTP 402, the wallet lacks USDC or is on the wrong
   network (Base). Say that plainly; do not retry.

## Guardrails

- Hard cap $0.01 per call, enforced in code (`maxValue` + spend guard).
- Only `www.blockchainiq.co` is contacted.
- This is market information, not financial advice.
