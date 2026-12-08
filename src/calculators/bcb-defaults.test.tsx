import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../shared/i18n/I18nProvider";
import { InflationCalculator } from "./inflation";
import { RateConversionCalculator } from "./rate-conversion";
import { TesouroDiretoCalculator } from "./tesouro-direto";

// Calculators seed some inputs from BCB data until the user edits them; these tests
// pin that behaviour (it is derived during render, not copied in by an effect).
const bcb = vi.hoisted(() => ({
  selic: { status: "loading", data: null, error: null } as {
    status: "loading" | "success" | "error";
    data: number | null;
    error: string | null;
  },
  ipca: { status: "loading", data: null, error: null } as {
    status: "loading" | "success" | "error";
    data: { date: string; value: number }[] | null;
    error: string | null;
  },
}));

vi.mock("../shared/hooks/useBcbSeries", () => ({
  useLatestSelic: () => bcb.selic,
  useIpcaMonthly: () => bcb.ipca,
}));

const wrap = (ui: ReactNode) => render(<I18nProvider>{ui}</I18nProvider>);
const hasInput = (value: string) => screen.queryAllByDisplayValue(value).length > 0;

beforeEach(() => {
  bcb.selic = { status: "loading", data: null, error: null };
  bcb.ipca = { status: "loading", data: null, error: null };
});

describe("rate conversion CDI reference", () => {
  it("uses the default until BCB answers, then Selic - 0.10pp", () => {
    const { rerender } = wrap(<RateConversionCalculator />);
    expect(hasInput("10,75")).toBe(true);

    bcb.selic = { status: "success", data: 0.15, error: null };
    rerender(<I18nProvider><RateConversionCalculator /></I18nProvider>);
    expect(hasInput("14,90")).toBe(true);
  });

  it("keeps the user's value once edited, and Reset goes back to BCB", () => {
    bcb.selic = { status: "success", data: 0.15, error: null };
    wrap(<RateConversionCalculator />);
    const cdi = screen.getByDisplayValue("14,90");
    fireEvent.change(cdi, { target: { value: "1200" } });
    expect(hasInput("12,00")).toBe(true);
    expect(hasInput("14,90")).toBe(false);

    fireEvent.click(screen.getByRole("button", { name: /restaurar|reset/i }));
    expect(hasInput("14,90")).toBe(true);
  });
});

describe("tesouro direto Selic", () => {
  it("follows BCB until edited", () => {
    bcb.selic = { status: "success", data: 0.15, error: null };
    wrap(<TesouroDiretoCalculator />);
    const selic = screen.getByDisplayValue("15,00");
    fireEvent.change(selic, { target: { value: "1100" } });
    expect(hasInput("11,00")).toBe(true);
    expect(hasInput("15,00")).toBe(false);
  });
});

describe("inflation range", () => {
  it("defaults to January five years before the latest IPCA month", () => {
    bcb.ipca = {
      status: "success",
      data: [
        { date: "2021-02-01", value: 1 },
        { date: "2026-10-01", value: 1 },
      ],
      error: null,
    };
    wrap(<InflationCalculator />);
    expect((document.getElementById("inf-start") as HTMLSelectElement).value).toBe("2021-01");
    expect((document.getElementById("inf-end") as HTMLSelectElement).value).toBe("2026-10");

    fireEvent.change(document.getElementById("inf-start")!, { target: { value: "2024-05" } });
    expect((document.getElementById("inf-start") as HTMLSelectElement).value).toBe("2024-05");
  });
});
