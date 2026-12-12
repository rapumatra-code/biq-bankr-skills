---
name: biq-spend-guard
description: Plan and cap x402 micropayment spend for Blockchain IQ API calls; estimate cost before paying and refuse anything above the user's budget.
tags: [blockchain-iq, x402, budget, safety]
version: 1
visibility: public
---

# Blockchain IQ Spend Guard

Use before ANY paid Blockchain IQ call, and whenever the user asks what a
data pull will cost.

## Price classes (catalog, verify before quoting)

- Market brief: $0.01 — the default, cheapest useful call.
- Other resources range $0.02–$0.50+; membership/data tiers cost more.
- Always read the live catalog first:
  `GET https://www.blockchainiq.co/api/x402/v1`

## Rules

1. State the exact price and network (Base/Solana/Polygon USDC) BEFORE
   paying, and get the user's go-ahead for anything above $0.05.
2. Set the authorization cap to the exact price (atomic units), never
   "unlimited" and never a round-up.
3. One call, no automatic retries. A timeout after settlement is a
   possible charge, not a free retry.
4. Track session spend; stop at the user's stated budget even if the
   task is unfinished, and report what was spent.
5. Never hold or request private keys in chat. Environment variable or
   the wallet's own signing flow only.

## Output

A one-line receipt after each call: resource, price paid, network,
transaction hash if available, remaining budget.
