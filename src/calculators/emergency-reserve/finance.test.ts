import { describe, expect, it } from "vitest";
import { calculateReserve } from "./finance";

const base = {
  monthlyExpenses: 5000,
  coverageMonths: 6,
  currentReserve: 0,
  monthlySavings: 1000,
  expectedAnnualReturn: 0,
};

describe("calculateReserve", () => {
  it("targets expenses times coverage and splits buffer/liquid", () => {
    const r = calculateReserve(base);
    expect(r.target).toBe(30_000);
    expect(r.monthsToReach).toBe(30);
    expect(r.alreadyCovered).toBe(false);
    expect(r.allocBuffer).toBe(5000);
    expect(r.allocLiquid).toBe(25_000);
  });

  it("reaches the target sooner with a positive return", () => {
    expect(calculateReserve({ ...base, expectedAnnualReturn: 10 }).monthsToReach).toBeLessThan(30);
  });

  it("is already covered when the reserve meets the target", () => {
    const r = calculateReserve({ ...base, currentReserve: 30_000 });
    expect(r.alreadyCovered).toBe(true);
    expect(r.monthsToReach).toBe(0);
  });

  it("never reaches the target without savings or return", () => {
    expect(calculateReserve({ ...base, monthlySavings: 0 }).monthsToReach).toBe(Infinity);
  });

  it("caps the buffer at the target for zero coverage", () => {
    const r = calculateReserve({ ...base, coverageMonths: 0 });
    expect(r.target).toBe(0);
    expect(r.allocBuffer).toBe(0);
    expect(r.allocLiquid).toBe(0);
    expect(r.alreadyCovered).toBe(true);
  });
});
