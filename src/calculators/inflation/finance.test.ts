import { describe, expect, it } from "vitest";
import { calculateInflation, defaultStart, listMonthOptions } from "./finance";

const series = [
  { date: "2024-01-01", value: 1 },
  { date: "2024-02-01", value: 2 },
  { date: "2024-03-01", value: -0.5 },
];

describe("calculateInflation", () => {
  it("accumulates every month after the start up to and including the end", () => {
    const r = calculateInflation({ amount: 100, startMonth: "2024-01", endMonth: "2024-03", series });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.monthsCovered).toBe(2);
    expect(r.accumulatedFactor).toBeCloseTo(1.02 * 0.995, 12);
    expect(r.adjustedAmount).toBeCloseTo(100 * 1.02 * 0.995, 10);
    expect(r.purchasingPowerLoss).toBeCloseTo(1 - 1 / (1.02 * 0.995), 12);
  });

  it("rejects empty or inverted ranges", () => {
    for (const [startMonth, endMonth] of [["", "2024-03"], ["2024-03", "2024-03"], ["2024-03", "2024-01"]]) {
      expect(calculateInflation({ amount: 100, startMonth, endMonth, series })).toEqual({
        ok: false,
        reason: "invalid-range",
      });
    }
  });

  it("reports missing data when the series does not cover the range", () => {
    expect(
      calculateInflation({ amount: 100, startMonth: "2025-01", endMonth: "2025-06", series }),
    ).toEqual({ ok: false, reason: "missing-data" });
  });
});

describe("month helpers", () => {
  it("lists months from Jan 1995 up to the latest one", () => {
    const opts = listMonthOptions("1996-03");
    expect(opts[0]).toBe("1995-01");
    expect(opts.at(-1)).toBe("1996-03");
    expect(opts).toHaveLength(15);
  });

  it("defaults the start to January five years before the latest month", () => {
    expect(defaultStart("2026-10")).toBe("2021-01");
    expect(defaultStart()).toBe("2020-01");
  });
});
