import { describe, expect, it } from "vitest";
import { calculatePayoff, type PayoffInput } from "./finance";

const base: PayoffInput = {
  outstandingBalance: 100_000,
  monthlyRatePct: 1,
  remainingMonths: 120,
  extraPayment: 20_000,
  mode: "reduceTerm",
};

describe("calculatePayoff", () => {
  it("without an extra payment both scenarios match", () => {
    const r = calculatePayoff({ ...base, extraPayment: 0 });
    expect(r.original.remainingMonths).toBe(120);
    expect(r.withExtra.remainingMonths).toBe(120);
    expect(r.interestSaved).toBeCloseTo(0, 6);
    expect(r.original.totalPayments).toBeCloseTo(r.original.installment * 120, 4);
    expect(r.original.totalInterest).toBeCloseTo(r.original.totalPayments - 100_000, 4);
  });

  it("reduceTerm keeps the installment and shortens the term", () => {
    const r = calculatePayoff(base);
    expect(r.withExtra.installment).toBe(r.original.installment);
    expect(r.monthsSaved).toBeGreaterThan(0);
    expect(r.interestSaved).toBeGreaterThan(0);
    // Every real paid includes the extra payment.
    expect(r.withExtra.totalPayments).toBeCloseTo(
      r.withExtra.totalInterest + 100_000,
      4,
    );
  });

  it("reducePayment keeps the term and lowers the installment", () => {
    const r = calculatePayoff({ ...base, mode: "reducePayment" });
    expect(r.withExtra.remainingMonths).toBe(120);
    expect(r.monthsSaved).toBe(0);
    expect(r.withExtra.installment).toBeCloseTo(r.original.installment * 0.8, 6);
    expect(r.interestSaved).toBeGreaterThan(0);
  });

  it("an extra payment covering the whole balance leaves nothing to pay", () => {
    const r = calculatePayoff({ ...base, extraPayment: 150_000, mode: "reducePayment" });
    expect(r.withExtra.installment).toBe(0);
    expect(r.withExtra.totalInterest).toBe(0);
    expect(r.interestSaved).toBeCloseTo(r.original.totalInterest, 6);
  });

  it("handles a zero interest rate", () => {
    const r = calculatePayoff({ ...base, monthlyRatePct: 0 });
    expect(r.original.installment).toBeCloseTo(100_000 / 120, 8);
    expect(r.original.totalInterest).toBe(0);
    expect(r.withExtra.remainingMonths).toBe(96);
  });
});
