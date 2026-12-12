---
name: biq-risk-checklist
description: Turn Blockchain IQ brief data into a pre-trade risk checklist (event risk, sentiment mismatch, invalidation) before the user acts.
tags: [blockchain-iq, risk, checklist, trading]
version: 1
visibility: public
---

# Blockchain IQ Risk Checklist

Use after `biq-market-brief`, or when the user is about to trade and asks
"what could go wrong?"

## Steps

1. Get the brief (one $0.01 paid call via `biq-market-brief`; reuse a
   brief fetched this session instead of paying again).
2. Build the checklist from brief data only:
   - **Event risk:** scheduled prints/unlocks/expiries the brief flags.
   - **Sentiment mismatch:** does the user's intended direction agree
     with brief sentiment? Flag disagreement explicitly.
   - **Invalidation:** what observable change would make the idea wrong?
   - **Size sanity:** suggest the user state max loss before entry;
     never pick a size for them.
3. End with a plain verdict: `proceed`, `wait`, or `skip`, plus the one
   reason that matters most.

## Guardrails

- No price predictions, no guaranteed returns, no financial advice —
  this is a structured second look at paid data.
- If the brief has no risk fields, say so; do not fabricate events.
