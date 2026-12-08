import { describe, expect, it } from "vitest";
import { abbreviateMoney, formatInt, formatMoney, formatNumber, formatPct } from "./format";

// Intl uses a non-breaking space between the currency symbol and the number.
const norm = (s: string) => s.replace(/\s/g, " ");

describe("format", () => {
  it("formats money in BRL for pt-BR and USD otherwise", () => {
    expect(norm(formatMoney(1234.5))).toBe("R$ 1.234,50");
    expect(formatMoney(1234.5, "en-US")).toBe("$1,234.50");
    expect(norm(formatMoney(-10))).toBe("-R$ 10,00");
  });

  it("formats decimals as percentages", () => {
    expect(formatPct(0.1234)).toBe("12,34%");
    expect(formatPct(0.1234, "en-US", 1)).toBe("12.3%");
    expect(formatPct(0)).toBe("0,00%");
  });

  it("formats plain numbers and integers", () => {
    expect(formatNumber(1234.567)).toBe("1.234,57");
    expect(formatInt(1234.6, "en-US")).toBe("1,235");
  });

  it("abbreviates large amounts", () => {
    expect(abbreviateMoney(2_500_000)).toBe("R$ 2,5M");
    expect(abbreviateMoney(12_400, "en-US")).toBe("$ 12k");
    expect(abbreviateMoney(999)).toBe("R$ 999");
    expect(abbreviateMoney(-1500)).toBe("R$ -2k");
  });
});
