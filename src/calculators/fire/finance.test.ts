import { describe, expect, it } from "vitest";
import { calculateFire } from "./finance";

const base = {
  annualExpenses: 60_000,
  withdrawalRatePct: 4,
  currentPortfolio: 0,
  monthlySavings: 5000,
  realReturnAnnualPct: 0,
};

describe("calculateFire", () => {
  it("applies the safe-withdrawal rule", () => {
    const r = calculateFire(base);
    expect(r.fireNumber).toBeCloseTo(1_500_000, 6);
    expect(r.monthlyPassive).toBeCloseTo(5000, 6);
    expect(r.monthsToFire).toBeCloseTo(300, 6);
    expect(r.yearsToFire).toBeCloseTo(25, 6);
    expect(r.alreadyFire).toBe(false);
  });

  it("is already FIRE when the portfolio covers the number", () => {
    const r = calculateFire({ ...base, currentPortfolio: 2_000_000 });
    expect(r.alreadyFire).toBe(true);
    expect(r.monthsToFire).toBe(0);
  });

  it("treats a zero withdrawal rate as unreachable", () => {
    const r = calculateFire({ ...base, withdrawalRatePct: 0 });
    expect(r.fireNumber).toBe(Infinity);
    expect(r.monthsToFire).toBe(Infinity);
  });

  it("a positive real return shortens the path", () => {
    expect(calculateFire({ ...base, realReturnAnnualPct: 5 }).yearsToFire).toBeLessThan(25);
  });
});
