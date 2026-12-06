import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, cleanup } from "@testing-library/react";
import { inrToMinorUnits, formatInr } from "@/lib/money";
import { CurrencyInput } from "@/components/hub/CurrencyInput";

describe("integer INR amounts", () => {
  it("keeps decimal calculations exact in paise", () => {
    expect(inrToMinorUnits("0.10")).toBe(10);
    expect(inrToMinorUnits("0.20")).toBe(20);
    expect(inrToMinorUnits("1234.56")).toBe(123456);
    expect(inrToMinorUnits("0")).toBe(0);
    expect(inrToMinorUnits("-1.05")).toBe(-105);
  });
  it("rejects excess precision, scientific notation and unsafe magnitudes", () => {
    for (const value of ["1.001", "1e3", "Infinity", "", "9,999", "90071992547409.92"]) expect(inrToMinorUnits(value)).toBeNull();
    expect(inrToMinorUnits("90071992547409.91")).toBe(Number.MAX_SAFE_INTEGER);
  });
  it("formats INR with Indian grouping and rejects noninteger paise", () => {
    expect(formatInr(12345678)).toBe("₹1,23,456.78");
    expect(formatInr(-105)).toBe("−₹1.05");
    expect(() => formatInr(1.5)).toThrow();
  });
  it("preserves incomplete input but does not emit a savable amount", () => {
    const changes: Array<[string, number | null]> = [];
    render(<CurrencyInput aria-label="Amount" value="" onValueChange={(text, minor) => changes.push([text, minor])} />);
    fireEvent.change(screen.getByRole("textbox", { name: "Amount" }), { target: { value: "12.34" } });
    fireEvent.change(screen.getByRole("textbox", { name: "Amount" }), { target: { value: "12." } });
    expect(changes).toEqual([["12.34", 1234], ["12.", null]]);
    cleanup();
  });
});