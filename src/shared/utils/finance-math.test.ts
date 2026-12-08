import { describe, expect, it } from "vitest";
import {
  annualToDailyBusiness,
  annualToMonthly,
  dailyBusinessToAnnual,
  dailyBusinessToMonthly,
  futureValue,
  monthlyToAnnual,
  monthlyToDailyBusiness,
  monthsToReach,
  priceInstallment,
  regressiveIR,
  requiredMonthly,
} from "./finance-math";

describe("rate conversions", () => {
  it("compounds monthly <-> annual", () => {
    expect(monthlyToAnnual(0.01)).toBeCloseTo(0.126825, 6);
    expect(annualToMonthly(0.126825)).toBeCloseTo(0.01, 6);
  });

  it("uses 252 business days for daily rates", () => {
    expect(dailyBusinessToAnnual(annualToDailyBusiness(0.1075))).toBeCloseTo(0.1075, 12);
    expect(annualToDailyBusiness(0.1)).toBeCloseTo(Math.pow(1.1, 1 / 252) - 1, 12);
  });

  it("round-trips monthly <-> daily", () => {
    expect(dailyBusinessToMonthly(monthlyToDailyBusiness(0.008))).toBeCloseTo(0.008, 12);
  });

  it("maps zero to zero and handles negative rates", () => {
    expect(annualToMonthly(0)).toBe(0);
    expect(monthlyToAnnual(-0.01)).toBeCloseTo(Math.pow(0.99, 12) - 1, 12);
  });
});

describe("regressiveIR", () => {
  it.each([
    [0, 0.225],
    [180, 0.225],
    [181, 0.2],
    [360, 0.2],
    [361, 0.175],
    [720, 0.175],
    [721, 0.15],
  ])("%i days -> %f", (days, rate) => {
    expect(regressiveIR(days)).toBe(rate);
  });
});

describe("futureValue", () => {
  it("compounds the initial amount and end-of-month contributions", () => {
    // 1000 at 1% for 12m + 100/month
    const fv = futureValue(1000, 100, 0.01, 12);
    expect(fv).toBeCloseTo(1000 * 1.01 ** 12 + 100 * ((1.01 ** 12 - 1) / 0.01), 8);
  });

  it("is linear at a zero rate", () => {
    expect(futureValue(1000, 100, 0, 12)).toBe(2200);
  });

  it("returns the initial amount for zero or negative months", () => {
    expect(futureValue(1000, 100, 0.01, 0)).toBe(1000);
    expect(futureValue(1000, 100, 0.01, -3)).toBe(1000);
  });
});

describe("requiredMonthly", () => {
  it("is the inverse of futureValue", () => {
    const pmt = requiredMonthly(1000, 50_000, 0.008, 60);
    expect(futureValue(1000, pmt, 0.008, 60)).toBeCloseTo(50_000, 6);
  });

  it("splits the gap evenly at a zero rate", () => {
    expect(requiredMonthly(1000, 13_000, 0, 12)).toBe(1000);
  });

  it("is zero when the initial amount already grows past the goal", () => {
    expect(requiredMonthly(10_000, 10_500, 0.01, 12)).toBe(0);
  });

  it("asks for the whole gap at once when there is no time", () => {
    expect(requiredMonthly(1000, 3000, 0.01, 0)).toBe(2000);
    expect(requiredMonthly(5000, 3000, 0.01, 0)).toBe(0);
  });
});

describe("monthsToReach", () => {
  it("is zero when the goal is already met", () => {
    expect(monthsToReach(100, 10, 0.01, 100)).toBe(0);
  });

  it("is consistent with futureValue", () => {
    const n = monthsToReach(1000, 200, 0.01, 20_000);
    expect(futureValue(1000, 200, 0.01, n)).toBeCloseTo(20_000, 6);
  });

  it("is linear at a zero rate", () => {
    expect(monthsToReach(0, 500, 0, 6000)).toBe(12);
  });

  it("is Infinity when the goal can never be reached", () => {
    expect(monthsToReach(0, 0, 0, 1000)).toBe(Infinity);
    expect(monthsToReach(1000, -50, 0, 2000)).toBe(Infinity);
    expect(monthsToReach(1000, -50, 0.01, 2000)).toBe(Infinity);
  });
});

describe("priceInstallment", () => {
  it("matches the French amortization formula", () => {
    // 100k, 1%/month, 360 months -> ~1028.61
    expect(priceInstallment(100_000, 0.01, 360)).toBeCloseTo(1028.61, 2);
  });

  it("divides evenly at a zero rate and returns 0 without months", () => {
    expect(priceInstallment(1200, 0, 12)).toBe(100);
    expect(priceInstallment(1200, 0.01, 0)).toBe(0);
  });
});
