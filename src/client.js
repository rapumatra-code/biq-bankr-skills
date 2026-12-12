// Blockchain IQ x402 client with a hard spend guard.
//
// Safety properties (the point of this package):
// - Only ever talks to the official Blockchain IQ host.
// - Refuses any resource priced above the caller's cap BEFORE paying.
// - Never retries a paid call automatically: a retry can double-charge.
// - Holds no private key; the signer is injected by the caller.

export const BIQ_HOST = "www.blockchainiq.co";
export const BRIEF_URL = "https://www.blockchainiq.co/api/x402/v1/brief";
export const BRIEF_PRICE_USD = 0.01;

export class SpendCapError extends Error {}
export class PaymentRequiredError extends Error {}
export class BiqApiError extends Error {}

export function assertAllowedUrl(url) {
  const u = new URL(url);
  if (u.protocol !== "https:" || u.hostname !== BIQ_HOST) {
    throw new BiqApiError(`Refusing non-Blockchain-IQ URL: ${u.hostname}`);
  }
  return u;
}

export function assertWithinCap(priceUsd, capUsd) {
  if (!(priceUsd > 0) || !(capUsd > 0)) {
    throw new SpendCapError("Price and cap must be positive numbers");
  }
  if (priceUsd > capUsd) {
    throw new SpendCapError(
      `Resource costs $${priceUsd} which exceeds cap $${capUsd}; not paying`
    );
  }
}

/**
 * @param {object} opts
 * @param {Function} opts.fetchImpl  fetch already wrapped for x402 payment,
 *                                   or plain fetch for unpaid probing.
 * @param {number} [opts.maxSpendUsd] hard per-call cap, default $0.05.
 */
export function createBiqClient({ fetchImpl, maxSpendUsd = 0.05 } = {}) {
  if (typeof fetchImpl !== "function") {
    throw new BiqApiError("fetchImpl is required (inject a payment-wrapped fetch)");
  }

  async function getJson(url, priceUsd) {
    assertAllowedUrl(url);
    assertWithinCap(priceUsd, maxSpendUsd);
    let res;
    try {
      res = await fetchImpl(url, { headers: { accept: "application/json" } });
    } catch (err) {
      // Network failure after a possible settlement: surface, never retry.
      throw new BiqApiError(`Request failed (not retried): ${err.message}`);
    }
    if (res.status === 402) {
      throw new PaymentRequiredError(
        "Server still wants payment; check wallet balance/network. Not retried."
      );
    }
    if (!res.ok) {
      throw new BiqApiError(`Blockchain IQ returned HTTP ${res.status}`);
    }
    return res.json();
  }

  return {
    /** Market brief — cheapest paid resource in the catalog ($0.01). */
    getMarketBrief: () => getJson(BRIEF_URL, BRIEF_PRICE_USD),
    maxSpendUsd,
  };
}

/** Turn a raw brief payload into a short, agent-readable digest. */
export function digestBrief(brief) {
  if (!brief || typeof brief !== "object") return "Empty brief.";
  const lines = [];
  const pick = (obj, keys) => keys.map((k) => obj?.[k]).find((v) => v != null);
  const headline = pick(brief, ["headline", "summary", "title", "brief"]);
  if (headline) lines.push(String(headline));
  const sentiment = pick(brief, ["sentiment", "mood", "bias"]);
  if (sentiment) lines.push(`Sentiment: ${sentiment}`);
  const risks = pick(brief, ["risks", "risk", "warnings"]);
  if (Array.isArray(risks) && risks.length) {
    lines.push(`Risks: ${risks.slice(0, 3).join("; ")}`);
  }
  if (!lines.length) lines.push(JSON.stringify(brief).slice(0, 500));
  return lines.join("\n");
}
