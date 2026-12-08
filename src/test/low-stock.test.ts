import { describe, expect, it } from "vitest";
import { needsReorder } from "@/lib/low-stock";
describe("low-stock rule", () => {
  it("flags stock at the reorder level", () => expect(needsReorder("5", "5")).toBe(true));
  it("flags stock below the reorder level", () => expect(needsReorder("2.5", "5")).toBe(true));
  it("ignores stock above the reorder level", () => expect(needsReorder("6", "5")).toBe(false));
  it("ignores materials without a reorder level", () => expect(needsReorder("0", "")).toBe(false));
});
