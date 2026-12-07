import { describe, it, expect } from "vitest";
import { traceAction, countDifference } from "@/lib/inventory-trace";
const id = "00000000-0000-4000-8000-000000000001";
describe("physical inventory rules", () => {
  it("permits physical counts of zero without negative counts", () => {
    const v = {
      action: "count",
      operation_key: id,
      material_id: id,
      warehouse_id: id,
      lot_id: "",
      counted_quantity: "0",
      reason: "Count evidence",
    };
    expect(traceAction.safeParse(v).success).toBe(true);
    expect(traceAction.safeParse({ ...v, counted_quantity: "-1" }).success).toBe(false);
  });
  it("computes count differences exactly to three decimal stock units", () => {
    expect(countDifference("3.125", "1.875")).toBe("-1.250");
    expect(countDifference("0", "0.001")).toBe("0.001");
  });
  it("requires written quality inspection evidence", () =>
    expect(traceAction.safeParse({ action: "approve", id, revision: 1, notes: "" }).success).toBe(
      false,
    ));
});
