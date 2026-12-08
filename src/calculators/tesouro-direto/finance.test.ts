import { describe, expect, it } from "vitest";
import { calculateTesouro, type TesouroInput } from "./finance";

const base: TesouroInput = {
  amount: 10_000,
  period: 2,
  timeUnit: "years",
  selicAnnualPct: 10,
  selicSpreadPct: 0,
  ipcaAnnualPct: 4,
  ipcaSpreadPct: 6,
  prefixedAnnualPct: 12,
  custodyFeePct: 0,
};

describe("calculateTesouro", () => {
  it("compounds each bond's gross rate and applies the IR bracket", () => {
    const r = calculateTesouro(base);
    expect(r.months).toBe(24);
    expect(r.holdingDays).toBe(720);
    expect(r.taxRate).toBe(0.175);
    expect(r.selic.finalGross).toBeCloseTo(10_000 * 1.1 ** 2, 8);
    expect(r.ipca.grossAnnual).toBeCloseTo(1.04 * 1.06 - 1, 12);
    expect(r.prefixed.ir).toBeCloseTo((10_000 * 1.12 ** 2 - 10_000) * 0.175, 8);
    expect(r.prefixed.netAtMaturity).toBeCloseTo(r.prefixed.finalGross - r.prefixed.ir, 8);
  });

  it("uses the highest bracket for short holdings", () => {
    expect(calculateTesouro({ ...base, period: 6, timeUnit: "months" }).taxRate).toBe(0.225);
  });

  it("deducts the custody fee on the average position before tax", () => {
    const r = calculateTesouro({ ...base, custodyFeePct: 0.2 });
    const avg = (10_000 + r.selic.finalGross) / 2;
    expect(r.selic.custodyFee).toBeCloseTo(avg * 0.002 * 2, 8);
    expect(r.selic.ir).toBeCloseTo((r.selic.finalGross - 10_000 - r.selic.custodyFee) * 0.175, 8);
  });

  it("never charges tax on a loss", () => {
    const r = calculateTesouro({ ...base, prefixedAnnualPct: -5 });
    expect(r.prefixed.ir).toBe(0);
    expect(r.prefixed.netAtMaturity).toBeCloseTo(r.prefixed.finalGross, 8);
  });

  it("returns the principal untouched for a zero period", () => {
    const r = calculateTesouro({ ...base, period: 0, custodyFeePct: 0.2 });
    expect(r.selic.finalGross).toBe(10_000);
    expect(r.selic.custodyFee).toBe(0);
    expect(r.selic.netAtMaturity).toBe(10_000);
  });
});
