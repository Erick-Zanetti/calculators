import { describe, expect, it } from "vitest";
import { convertRate } from "./finance";

const cdiAnnual = 0.1;

describe("convertRate", () => {
  it("converts an annual rate into the other units", () => {
    const r = convertRate({ rate: 10, unit: "annual", cdiAnnual });
    expect(r.annual).toBeCloseTo(0.1, 12);
    expect(r.monthly).toBeCloseTo(1.1 ** (1 / 12) - 1, 12);
    expect(r.daily).toBeCloseTo(1.1 ** (1 / 252) - 1, 12);
    expect(r.pctOfCdi).toBeCloseTo(1, 12);
  });

  it("converts monthly and daily inputs to annual", () => {
    expect(convertRate({ rate: 1, unit: "monthly", cdiAnnual }).annual).toBeCloseTo(1.01 ** 12 - 1, 12);
    expect(convertRate({ rate: 0.04, unit: "daily", cdiAnnual }).annual).toBeCloseTo(1.0004 ** 252 - 1, 12);
  });

  it("treats pctCdi input as a percentage of the CDI", () => {
    const r = convertRate({ rate: 110, unit: "pctCdi", cdiAnnual });
    expect(r.annual).toBeCloseTo(0.11, 12);
    expect(r.pctOfCdi).toBeCloseTo(1.1, 12);
  });

  it("handles zero and negative rates", () => {
    expect(convertRate({ rate: 0, unit: "annual", cdiAnnual })).toMatchObject({ daily: 0, monthly: 0, annual: 0, pctOfCdi: 0 });
    expect(convertRate({ rate: -1, unit: "monthly", cdiAnnual }).annual).toBeLessThan(0);
  });

  it("leaves % of CDI undefined (NaN) without a CDI", () => {
    expect(convertRate({ rate: 10, unit: "annual", cdiAnnual: 0 }).pctOfCdi).toBeNaN();
  });
});
