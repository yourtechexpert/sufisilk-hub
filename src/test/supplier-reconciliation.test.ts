import { describe, it, expect } from "vitest";
import { requestCreate, supplierResponse, supplierLink, requestRow } from "@/lib/supplier-links";
import { invoiceTotal, invoiceBalance, reconcileAction } from "@/lib/purchase-reconciliation";
const id = "00000000-0000-4000-8000-000000000001";
const line = {
  material_id: id,
  unit_price_minor: null,
  minimum_quantity: null,
  valid_until: null,
  supplier_fragrance_name: "Original",
  remarks: "Available as a sample",
};
describe("private supplier responses", () => {
  it("permits remarks without any mandatory price fields", () =>
    expect(
      supplierResponse.parse({ lines: [line], remarks: "" }).lines[0]?.unit_price_minor,
    ).toBeNull());
  it("requires minimum and validity only when a price is supplied", () => {
    expect(
      supplierResponse.safeParse({ lines: [{ ...line, unit_price_minor: 100 }], remarks: "" })
        .success,
    ).toBe(false);
  });
  it("strips attempted reference price changes", () => {
    expect(
      supplierResponse.parse({ lines: [{ ...line, reference_price_minor: 5 }], remarks: "" })
        .lines[0],
    ).not.toHaveProperty("reference_price_minor");
  });
  it("limits request expiry and rejects duplicate materials", () => {
    const v = {
      action: "create",
      supplier_id: id,
      title: "Request",
      days: 31,
      items: [{ material_id: id, quantity: "1" }],
    };
    expect(requestCreate.safeParse(v).success).toBe(false);
    expect(
      requestCreate.safeParse({ ...v, days: 7, items: [...v.items, ...v.items] }).success,
    ).toBe(false);
  });
  it("reads database numeric minimum quantities without losing suggestions", () => {
    const row = requestRow.parse({
      id,
      supplier_id: id,
      title: "Request",
      items: [],
      expires_at: "2099-01-01",
      status: "submitted",
      revision: 2,
      suppliers: null,
      quotation_responses: [
        {
          lines: [
            { ...line, unit_price_minor: 125, minimum_quantity: 1.125, valid_until: "2099-01-01" },
          ],
          remarks: "",
          review_notes: "",
        },
      ],
    });
    expect(row.quotation_responses[0]?.lines[0]?.minimum_quantity).toBe("1.125");
  });
  it("keeps capabilities in fragments rather than query strings", () => {
    const url = new URL(supplierLink("https://hub.example.invalid/path", "a".repeat(43)));
    expect(url.search).toBe("");
    expect(url.hash).toBe(`#${"a".repeat(43)}`);
  });
});
describe("supplier financial reconciliation", () => {
  it("adds invoice taxes and delivery and subtracts discounts exactly", () =>
    expect(
      invoiceTotal({
        subtotal_minor: 12500,
        tax_minor: 2250,
        delivery_minor: 300,
        discount_minor: 50,
      }),
    ).toBe(15000));
  it("rejects negative/unsafe invoice totals and inverted due dates", () => {
    expect(() =>
      invoiceTotal({
        subtotal_minor: Number.MAX_SAFE_INTEGER,
        tax_minor: 1,
        delivery_minor: 0,
        discount_minor: 0,
      }),
    ).toThrow();
    expect(
      reconcileAction.safeParse({
        action: "invoice",
        operation_key: id,
        purchase_order_id: id,
        invoice_number: "INV",
        invoice_date: "2026-12-07",
        due_date: "2026-12-06",
        subtotal_minor: 100,
        tax_minor: 0,
        delivery_minor: 0,
        discount_minor: 0,
      }).success,
    ).toBe(false);
  });
  it("separates outstanding payables from refund owed after credits", () => {
    expect(invoiceBalance({ total_minor: 1000, credit_minor: 200, paid_minor: 500 })).toEqual({
      outstanding: 300,
      refund_due: 0,
    });
    expect(invoiceBalance({ total_minor: 1000, credit_minor: 600, paid_minor: 800 })).toEqual({
      outstanding: 0,
      refund_due: 400,
    });
  });
  it("requires return reasons and positive exact quantities", () => {
    expect(
      reconcileAction.safeParse({
        action: "return",
        operation_key: id,
        purchase_order_id: id,
        material_id: id,
        quantity: "0",
        reason: "Damage",
      }).success,
    ).toBe(false);
  });
});
