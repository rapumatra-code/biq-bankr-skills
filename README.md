# biq-bankr-skills

A Bankr skills package (3 skills) for the [Blockchain IQ](https://www.blockchainiq.co)
x402 API, built for the Happy Holidays Build Contest — **Slot 3: Bankr skills
package**.

Most x402 demos show how to pay. This package is built around how **not to
overpay**: every call is capped at its exact price, retries are refused
(a retry after settlement can double-charge), only the official host is
contacted, and no private key ever touches the repo or the chat.

## Skills

| Skill | What it does |
|---|---|
| `skills/biq-market-brief` | One $0.01 paid call → headline, sentiment, top risks digest |
| `skills/biq-spend-guard` | Price-check + budget cap before any paid call; receipt after |
| `skills/biq-risk-checklist` | Brief data → pre-trade risk checklist with a plain verdict |

## Quick start (the paid call)

Requires Node ≥ 20 and a Base wallet holding at least $0.01 USDC.

```bash
npm install
PRIVATE_KEY=0x... npm run paid-call
```

This makes exactly one paid call to
`GET https://www.blockchainiq.co/api/x402/v1/brief` ($0.01 USDC on Base via
x402) and prints the digest plus the raw brief. The x402 authorization is
capped at 10000 atomic USDC ($0.01) in code, so a mispriced challenge
cannot charge more.

## Tests

```bash
npm test
```

8 tests, no network, no wallet: cap refusal before any request, 402
handling without retry, network-failure no-retry (double-charge guard),
host allowlist, digest formatting.

## Design notes

- `src/client.js` holds no key; the payment-wrapped `fetch` is injected.
- Spend guard runs **before** the request, not after the charge.
- Errors are typed (`SpendCapError`, `PaymentRequiredError`, `BiqApiError`)
  so an agent can react without parsing strings.
- Dependencies pinned (`viem`, `x402-fetch`).

## License

MIT. Market information only — not financial advice.
