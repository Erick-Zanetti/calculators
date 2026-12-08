import { describe, expect, it } from "vitest";
import { calculate, monthlyRateFrom, monthsFromInput, type CalcInput } from "./finance";

const base: CalcInput = {
  initial: 1000,
  monthly: 100,
  rate: 1,
  ratePeriod: "monthly",
  period: 12,
  timeUnit: "months",
};

describe("compound-interest helpers", () => {
  it("converts periods to whole months", () => {
    expect(monthsFromInput(2, "years")).toBe(24);
    expect(monthsFromInput(1.5, "years")).toBe(18);
    expect(monthsFromInput(7.6, "months")).toBe(8);
  });

  it("converts a yearly effective rate to the equivalent monthly one", () => {
    expect(monthlyRateFrom(1, "monthly")).toBe(0.01);
    expect(monthlyRateFrom(12.6825, "yearly")).toBeCloseTo(0.01, 6);
  });
});

describe("calculate", () => {
  it("builds one row per month with cumulative totals", () => {
    const r = calculate(base);
    expect(r.months).toBe(12);
    expect(r.rows).toHaveLength(12);
    expect(r.rows[0]).toMatchObject({ month: 1, year: 1, interestMonth: 10, balance: 1110 });
    expect(r.rows[11].year).toBe(1);
    expect(r.invested).toBe(2200);
    expect(r.finalBalance).toBeCloseTo(1000 * 1.01 ** 12 + 100 * ((1.01 ** 12 - 1) / 0.01), 8);
    expect(r.interestTotal).toBeCloseTo(r.finalBalance - r.invested, 8);
    expect(r.hasInflation).toBe(false);
    expect(r.finalRealBalance).toBe(r.finalBalance);
  });

  it("handles a zero period", () => {
    const r = calculate({ ...base, period: 0 });
    expect(r.rows).toEqual([]);
    expect(r.finalBalance).toBe(1000);
    expect(r.invested).toBe(1000);
    expect(r.interestTotal).toBe(0);
  });

  it("handles a zero rate", () => {
    const r = calculate({ ...base, rate: 0 });
    expect(r.finalBalance).toBe(2200);
    expect(r.interestTotal).toBe(0);
  });

  it("handles a negative rate", () => {
    const r = calculate({ ...base, monthly: 0, rate: -1 });
    expect(r.finalBalance).toBeCloseTo(1000 * 0.99 ** 12, 8);
    expect(r.interestTotal).toBeLessThan(0);
  });

  it("discounts the real balance by inflation", () => {
    const r = calculate({ ...base, monthly: 0, rate: 0, inflationAnnual: 10 });
    expect(r.hasInflation).toBe(true);
    expect(r.finalBalance).toBe(1000);
    expect(r.finalRealBalance).toBeCloseTo(1000 / 1.1, 8);
  });

  it("ignores zero or null inflation", () => {
    expect(calculate({ ...base, inflationAnnual: 0 }).hasInflation).toBe(false);
    expect(calculate({ ...base, inflationAnnual: null }).hasInflation).toBe(false);
  });

  it("grows contributions with inflation only when asked", () => {
    const flat = calculate({ ...base, rate: 0, inflationAnnual: 10 });
    const grown = calculate({ ...base, rate: 0, inflationAnnual: 10, inflateContributions: true });
    expect(flat.rows[11].contribution).toBe(100);
    expect(grown.rows[11].contribution).toBeCloseTo(110, 8);
    expect(grown.invested).toBeGreaterThan(flat.invested);
  });
});
