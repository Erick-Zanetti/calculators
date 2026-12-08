import { describe, expect, it } from "vitest";
import { calculateGoal, type GoalInput } from "./finance";

const base: GoalInput = {
  goal: 12_000,
  current: 0,
  rate: 0,
  ratePeriod: "monthly",
  period: 1,
  timeUnit: "years",
};

describe("calculateGoal", () => {
  it("splits the goal evenly at a zero rate", () => {
    const r = calculateGoal(base);
    expect(r.months).toBe(12);
    expect(r.monthlyContribution).toBe(1000);
    expect(r.totalContributed).toBe(12_000);
    expect(r.totalInterest).toBe(0);
    expect(r.finalValue).toBe(12_000);
    expect(r.goalCoveragePct).toBe(0);
  });

  it("needs less per month when interest helps, and still reaches the goal", () => {
    const r = calculateGoal({ ...base, rate: 12, ratePeriod: "yearly", current: 2000 });
    expect(r.monthlyContribution).toBeLessThan(10_000 / 12);
    expect(r.finalValue).toBeCloseTo(12_000, 6);
    expect(r.totalInterest).toBeGreaterThan(0);
    expect(r.goalCoveragePct).toBeCloseTo(2000 / 12_000, 10);
  });

  it("asks for nothing when the goal is already reached", () => {
    const r = calculateGoal({ ...base, current: 15_000 });
    expect(r.alreadyAtGoal).toBe(true);
    expect(r.monthlyContribution).toBe(0);
    expect(r.goalCoveragePct).toBe(1);
  });

  it("treats a zero goal as fully covered", () => {
    const r = calculateGoal({ ...base, goal: 0 });
    expect(r.goalCoveragePct).toBe(1);
    expect(r.alreadyAtGoal).toBe(true);
  });

  it("rounds fractional periods to whole months", () => {
    expect(calculateGoal({ ...base, period: 6.4, timeUnit: "months" }).months).toBe(6);
  });
});
