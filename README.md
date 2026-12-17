# shopify-trial-cost

What a new Shopify store pays for its **plan subscription**, month by month, under each of the three starter offers —
and a tiny zero-dependency JavaScript function that computes it.

> Offer terms checked **2026-12-17** and US plan prices 2026-12-09, against Shopify's own pages (sources at the bottom). Shopify says trial length and
> pricing are subject to change and might vary by store location, so re-check the page before you rely on a figure.
> Scope: plan subscription only, monthly billing, USD as shown on the US pages. Card processing, apps, domains and
> taxes are not included.

## The three offers at a glance

| Offer | Who gets it | Months 1–3 | Month 4 | Months 5–6 | Months 7–12 | Year one, Basic |
|---|---|---|---|---|---|---|
| Public signup | Anyone signing up at shopify.com (US page: "Try 3 days free, then $1/month for 3 months"; most plans, not Plus) | $1/mo | $39 | $39/mo | $39/mo | **$354** |
| AI-tool store | Stores created with an AI tool (e.g. the Stripe Projects CLI) or a vibe-code partner | $0 while you build (free trial, store can't sell yet); $39/mo from the month you choose a plan | $0 if still building, else $39 | $39/mo | $39/mo | **$312** if you build all 4 months first; **$468** if you choose a plan at claim |
| 1MBB program | Basic plan, US and Canada only, through the 1 Million Black Businesses program | $1/mo | $1 | $1/mo | $39/mo | $6 for months 1–6, then $39/mo |

Standard monthly prices used: Basic $39, Grow $105, Advanced $399 (monthly billing). On the AI-tool route the free
months are for building and testing only: selling needs a paid plan, and choosing one ends the trial and starts billing; the AI-tool totals assume no promotional rate applies when you choose (section 2 explains why).

## 1. Public signup — 3 days free, then $1/month for 3 months

On the US pricing page the offer reads "Try 3 days free, then $1/month for 3 months", on most plans; Plus is not
covered. The 3 free days sit inside month one. After the third promotional month the plan's standard monthly price
applies, and the date it starts is printed in **Settings → Plan** of your store.

| Plan | Months 1–3 | Months 4–12 | Year one |
|---|---|---|---|
| Basic | 3 × $1 | 9 × $39 | $354 |
| Grow | 3 × $1 | 9 × $105 | $948 |
| Advanced | 3 × $1 | 9 × $399 | $3,594 |

The `$1` is the US amount. Other country pages print their own amount (for example £1, €1 or ₹20), so read the
page for your country rather than converting.

Details, including what happens on the date the promo ends:
[Shopify's 3-month $1 offer, explained](https://shopify.ecom-store.pro/blog/shopify-3-month-trial/).

## 2. Stores created with an AI tool — a free trial for building, currently 4 months

Shopify's Help Center says a store created with an AI tool, such as the Stripe Projects CLI, or with a vibe-code
partner starts with a free trial, "currently 4 months". The trial begins when you save or claim the store, not when
the tool creates it; a Stripe Projects CLI store has no claim step, so its trial starts when the CLI creates it on the
trial plan, and a CLI store created on a paid plan gets no trial. Connecting an AI tool to a store you already have creates no new store and no new trial.

The trial covers building and testing, not selling. The store starts with its storefront password-protected, and to
remove the password and sell you choose a paid plan in the Shopify admin (a Stripe Projects CLI store you then launch from the Online Store page of the admin). On this route the Help Center says:
"Choosing a paid plan ends the free trial, and any remaining trial time doesn't carry over. Billing for your plan
starts when you choose it, at any promotional pricing that's available to you." If the trial ends before you choose a
plan, the store is paused until you choose one. Shopify's public trial keeps a different rule (a plan chosen during
that trial is charged only after the trial ends), so don't reuse that logic for these stores.

Year one therefore turns on one number: how many whole months you build before choosing a plan (`buildMonths`, 0 to
4). Every month the store sells is a paid month, so the cost is (12 − `buildMonths`) × the plan price.

| Months built before choosing a plan | Basic, year one | Against public signup ($354) |
|---|---|---|
| 0 (plan chosen at claim) | $468 | $114 more |
| 1 | $429 | $75 more |
| 2 | $390 | $36 more |
| 3 | $351 | $3 less |
| 4 (plan chosen just before the trial ends) | $312 | $42 less |

The same break-even holds on all three plans: the AI-tool route beats the public signup only if you build for at least 3
months first. Grow costs $1,260 with the plan chosen at claim, $945 after 3 months of building and $840 after 4
(public signup: $948); Advanced costs $4,788, $3,591 and $3,192 (public signup: $3,594).

These totals assume no promotional rate applies when you choose a plan: the Help Center says billing starts "at any
promotional pricing that's available to you" but doesn't name a rate, and if one applies, the AI-tool route costs less
than shown. The comparison also assumes the public $1 rate covers your plan, which the pricing page offers on "most
plans" without naming them.

Details, including which tools qualify: [Shopify's 4-month free trial for AI-built stores](https://shopify.ecom-store.pro/blog/shopify-4-month-free-trial/).

## 3. 1MBB — Basic at $1/month for the first 6 months

The only confirmed route to six months at $1 is the 1MBB (1 Million Black Businesses) program: the Basic plan, for
merchants in the US and Canada only. Shopify's US pricing page shows the 3-month term, and the Help Center says the term "is determined by when you
create your Shopify account and start your free trial". The 1MBB page localizes the amount, so the US rendering reads $1.

| Plan | Months 1–6 | From month 7 |
|---|---|---|
| Basic | 6 × $1 = $6 | $39/mo |

At the standard rate those first six months would cost $234 (6 × $39); on the program they cost $6.

Details, including who qualifies: [Shopify $1 for 6 months — what's real](https://shopify.ecom-store.pro/blog/shopify-6-month-trial/).

## Calculator

```js
import { monthByMonth, totalCost } from "./trial-cost.js";

totalCost("public3", "basic");                         // 354
totalCost("aiTool4", "basic");                         // 312 (default: build all 4 months, choose the plan just before the trial ends)
totalCost("aiTool4", "basic", 12, { buildMonths: 0 }); // 468 (plan chosen at claim, billed from month 1)
totalCost("aiTool4", "grow", 12, { buildMonths: 3 });  // 945
monthByMonth("aiTool4", "basic", 12, { buildMonths: 2 }).slice(1, 4);
// [ { month: 2, usd: 0, phase: 'free' },
//   { month: 3, usd: 39, phase: 'standard' },
//   { month: 4, usd: 39, phase: 'standard' } ]
```

Offer keys: `public3`, `aiTool4`, `oneMbb6`. Plans: `basic`, `grow`, `advanced` (`oneMbb6` is Basic-only and
throws for other plans). The optional fourth argument `{ buildMonths }` applies to `aiTool4` only: the whole months
you build on the trial before choosing a plan, 0 to 4, default 4. A value outside 0–4, a fraction, or `buildMonths`
passed to another offer throws. On `aiTool4` the phase `free` means a trial month (building and testing, storefront
password-protected, no sales); billing at the standard price starts the month you choose a plan. The model counts
whole months and assumes no promotional rate when you choose. Run the checks with `node test.js` (Node 18+, no
install step).

## Sources (offer terms checked 2026-12-17, US plan prices 2026-12-09)

- Shopify pricing page — plan prices and the public $1 offer: https://www.shopify.com/pricing
- Shopify Help Center, free trial — AI-tool and vibe-code-partner stores, and what choosing a paid plan does to the trial: https://help.shopify.com/en/manual/intro-to-shopify/pricing-plans/free-trial
- Shopify Help Center, store created with AI — when the trial starts, removing the storefront password: https://help.shopify.com/en/manual/ai-powered-tools/connecting-ai-tools/setting-up-a-store-created-with-ai
- Shopify 1MBB program page: https://www.shopify.com/1mbb

Re-check the sources above before relying on a figure.

---

Maintained by Ecom Store Pro, an independent site for Shopify merchants (not affiliated with Shopify). This README was
written with AI assistance and checked against the sources above. MIT License.
