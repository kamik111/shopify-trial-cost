// Run: node test.js  (Node 18+, no dependencies)
import assert from "node:assert/strict";
import { monthByMonth, totalCost } from "./trial-cost.js";

// Year-one totals, monthly billing, USD
assert.equal(totalCost("public3", "basic"), 354); // 3 x $1 + 9 x $39
assert.equal(totalCost("public3", "grow"), 948); // 3 x $1 + 9 x $105
assert.equal(totalCost("public3", "advanced"), 3594); // 3 x $1 + 9 x $399
assert.equal(monthByMonth("oneMbb6").slice(0, 6).reduce((a, r) => a + r.usd, 0), 6); // 6 x $1

// AI-tool route: choosing a plan ends the trial and starts billing, so year one = (12 - buildMonths) x price
assert.equal(totalCost("aiTool4", "basic"), 312); // default: build all 4 months, then choose: 8 x $39
assert.equal(totalCost("aiTool4", "basic", 12, { buildMonths: 4 }), 312); // 8 x $39
assert.equal(totalCost("aiTool4", "basic", 12, { buildMonths: 3 }), 351); // 9 x $39
assert.equal(totalCost("aiTool4", "basic", 12, { buildMonths: 0 }), 468); // plan chosen at claim: 12 x $39
assert.equal(totalCost("aiTool4", "grow"), 840); // 8 x $105
assert.equal(totalCost("aiTool4", "advanced"), 3192); // 8 x $399

// Break-even against public signup: the AI-tool route is cheaper only from 3 months of building
for (const plan of ["basic", "grow", "advanced"]) {
  assert.ok(totalCost("aiTool4", plan, 12, { buildMonths: 3 }) < totalCost("public3", plan));
  assert.ok(totalCost("aiTool4", plan, 12, { buildMonths: 2 }) > totalCost("public3", plan));
}

// Month shape
assert.deepEqual(monthByMonth("oneMbb6").slice(5, 7), [
  { month: 6, usd: 1, phase: "promo" },
  { month: 7, usd: 39, phase: "standard" },
]);
assert.equal(monthByMonth("aiTool4")[3].phase, "free");
assert.equal(monthByMonth("aiTool4")[4].usd, 39);
assert.deepEqual(monthByMonth("aiTool4", "basic", 12, { buildMonths: 0 })[0], { month: 1, usd: 39, phase: "standard" });
assert.deepEqual(monthByMonth("aiTool4", "basic", 12, { buildMonths: 2 }).slice(1, 3), [
  { month: 2, usd: 0, phase: "free" },
  { month: 3, usd: 39, phase: "standard" },
]);

// buildMonths: whole months 0..4, aiTool4 only
assert.throws(() => totalCost("aiTool4", "basic", 12, { buildMonths: 5 }), /buildMonths must be a whole number from 0 to 4/);
assert.throws(() => totalCost("aiTool4", "basic", 12, { buildMonths: -1 }), /buildMonths must be a whole number/);
assert.throws(() => totalCost("aiTool4", "basic", 12, { buildMonths: 2.5 }), /buildMonths must be a whole number/);
assert.throws(() => totalCost("public3", "basic", 12, { buildMonths: 2 }), /applies only to aiTool4/);

// 1MBB is Basic-only
assert.throws(() => totalCost("oneMbb6", "grow"), /applies only to: basic/);

console.log("all checks passed");
