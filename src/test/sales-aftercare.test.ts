import { describe, it, expect } from "vitest";
import { aftercareAction } from "@/lib/sales-aftercare";
const id = "00000000-0000-4000-8000-000000000001";
describe("return and COD rules", () => {
  it("requires COD gross to reconcile exactly to fees plus bank remittance", () => {
    const v = {
      action: "cod",
      operation_key: id,
      order_id: id,
      gross_minor: 11800,
      fee_minor: 100,
      net_minor: 11700,
      reference: "Actual reference",
    };
    expect(aftercareAction.safeParse(v).success).toBe(true);
    expect(aftercareAction.safeParse({ ...v, net_minor: 11699 }).success).toBe(false);
  });
  it("requires return reasons and unique variation quantities", () => {
    const v = {
      action: "request",
      operation_key: id,
      order_id: id,
      kind: "customer",
      reason: "Changed mind",
      lines: [{ variation_id: id, quantity: 1 }],
    };
    expect(aftercareAction.safeParse(v).success).toBe(true);
    expect(aftercareAction.safeParse({ ...v, lines: [...v.lines, ...v.lines] }).success).toBe(
      false,
    );
    expect(aftercareAction.safeParse({ ...v, reason: "" }).success).toBe(false);
  });
  it("requires inspection evidence before restock approval", () =>
    expect(
      aftercareAction.safeParse({
        action: "approve",
        operation_key: id,
        id,
        revision: 1,
        notes: "",
      }).success,
    ).toBe(false));
});
