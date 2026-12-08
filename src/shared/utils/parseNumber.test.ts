import { describe, expect, it } from "vitest";
import { formatBRNumber, parseBRNumber } from "./parseNumber";

describe("parseBRNumber", () => {
  it("parses Brazilian thousands and decimal separators", () => {
    expect(parseBRNumber("1.234,56")).toBe(1234.56);
    expect(parseBRNumber("1.000.000")).toBe(1_000_000);
    expect(parseBRNumber(" 12 345,5 ")).toBe(12345.5);
  });

  it("parses negatives and zero", () => {
    expect(parseBRNumber("-10,5")).toBe(-10.5);
    expect(parseBRNumber("0")).toBe(0);
  });

  it("returns 0 for empty or invalid input", () => {
    expect(parseBRNumber("")).toBe(0);
    expect(parseBRNumber("abc")).toBe(0);
    expect(parseBRNumber("1,2,3")).toBe(0);
  });
});

describe("formatBRNumber", () => {
  it("formats with pt-BR separators and fixed digits", () => {
    expect(formatBRNumber(1234.5)).toBe("1.234,50");
    expect(formatBRNumber(0.125, 1)).toBe("0,1");
    expect(formatBRNumber(-3, 0)).toBe("-3");
  });

  it("returns an empty string for non-finite values", () => {
    expect(formatBRNumber(Number.NaN)).toBe("");
    expect(formatBRNumber(Infinity)).toBe("");
  });

  it("round-trips through parseBRNumber", () => {
    expect(parseBRNumber(formatBRNumber(987654.32))).toBe(987654.32);
  });
});
