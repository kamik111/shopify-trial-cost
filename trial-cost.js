// trial-cost.js — what a new Shopify store pays for its plan, month by month,
// under each of the three starter offers. Zero dependencies; works in Node 18+
// (ES module) and in the browser.
//
// Scope: the plan subscription only, billed monthly, in USD (US pages).
// Card processing, apps, domains and taxes are NOT included.
// Offer terms checked 2026-12-17, US plan prices 2026-12-09, against Shopify's own pages — see README.md.
//
// AI-tool route: the free trial is for building and testing. Choosing a paid plan
// (which you need to sell) ends the trial, remaining trial time doesn't carry over,
// and billing starts when you choose it. So year one depends on how many whole
// months you build before choosing a plan: pass { buildMonths } (0..4).

/** Standard monthly price per plan, USD, monthly billing (shopify.com/pricing). */
export const PLANS_USD = Object.freeze({ basic: 39, grow: 105, advanced: 399 });

/**
 * The three starter offers.
 * freeMonths  — months at $0 before any paid month (for aiTool4: the trial length,
 *               the most you can build for free; the months actually used come from opts.buildMonths)
 * promoMonths — months at promoRate after the free months
 * promoRate   — USD per month during the promotional months (US amount)
 * choosePlanEndsTrial — true when choosing a paid plan ends the free trial and starts billing at once
 * plans       — plans the offer applies to
 */
export const OFFERS = Object.freeze({
  public3: Object.freeze({
    label: "Public signup (US): 3 days free, then $1/month for 3 months on most plans",
    freeMonths: 0, // the 3 free days sit inside month one
    promoMonths: 3,
    promoRate: 1,
    choosePlanEndsTrial: false,
    plans: ["basic", "grow", "advanced"],
  }),
  aiTool4: Object.freeze({
    label: "Store created with an AI tool or a vibe-code partner: free trial, currently 4 months, for building and testing; choosing a paid plan ends it and billing starts then",
    freeMonths: 4,
    promoMonths: 0, // assumes no promotional rate applies when you choose a plan (Shopify names none)
    promoRate: 0,
    choosePlanEndsTrial: true,
    plans: ["basic", "grow", "advanced"], // assumption: the free-trial page's general plan list; the AI-tool sentence names no plan
  }),
  oneMbb6: Object.freeze({
    label: "1MBB program (Basic plan, US and Canada only): $1/month for the first 6 months",
    freeMonths: 0,
    promoMonths: 6,
    promoRate: 1,
    choosePlanEndsTrial: false,
    plans: ["basic"],
  }),
});

/**
 * Free months actually used. For aiTool4, opts.buildMonths = whole months you build
 * on the trial before choosing a plan (0..4; default 4 = choose the plan as the trial ends).
 * Any other offer rejects buildMonths.
 */
function resolveFreeMonths(offerKey, offer, opts) {
  const buildMonths = (opts ?? {}).buildMonths;
  if (buildMonths === undefined) return offer.freeMonths;
  if (!offer.choosePlanEndsTrial) {
    throw new Error(`Option "buildMonths" applies only to aiTool4, not to "${offerKey}"`);
  }
  if (!Number.isInteger(buildMonths) || buildMonths < 0 || buildMonths > offer.freeMonths) {
    throw new Error(
      `buildMonths must be a whole number from 0 to ${offer.freeMonths} (months you build on the trial before choosing a plan); got ${JSON.stringify(buildMonths)}`
    );
  }
  return buildMonths;
}

/**
 * Month-by-month plan cost.
 * @param {keyof OFFERS} offerKey
 * @param {keyof PLANS_USD} [plan="basic"]
 * @param {number} [months=12]
 * @param {{buildMonths?: number}} [opts] — aiTool4 only: whole months built before choosing a plan, 0..4 (default 4)
 * @returns {{month:number, usd:number, phase:"free"|"promo"|"standard"}[]}
 *   On aiTool4, "free" is a trial month: building and testing, storefront password-protected, no sales.
 */
export function monthByMonth(offerKey, plan = "basic", months = 12, opts = {}) {
  const offer = OFFERS[offerKey];
  if (!offer) throw new Error(`Unknown offer "${offerKey}". Use one of: ${Object.keys(OFFERS).join(", ")}`);
  if (!(plan in PLANS_USD)) throw new Error(`Unknown plan "${plan}". Use one of: ${Object.keys(PLANS_USD).join(", ")}`);
  if (!offer.plans.includes(plan)) throw new Error(`Offer "${offerKey}" applies only to: ${offer.plans.join(", ")}`);
  const freeMonths = resolveFreeMonths(offerKey, offer, opts);
  const rows = [];
  for (let m = 1; m <= months; m++) {
    if (m <= freeMonths) rows.push({ month: m, usd: 0, phase: "free" });
    else if (m <= freeMonths + offer.promoMonths) rows.push({ month: m, usd: offer.promoRate, phase: "promo" });
    else rows.push({ month: m, usd: PLANS_USD[plan], phase: "standard" });
  }
  return rows;
}

/** Total plan cost over `months` months (default: the first year). */
export function totalCost(offerKey, plan = "basic", months = 12, opts = {}) {
  return monthByMonth(offerKey, plan, months, opts).reduce((sum, r) => sum + r.usd, 0);
}
