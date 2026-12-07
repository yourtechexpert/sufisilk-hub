import { z } from "zod";
import { minorMoney, quantityText } from "./registers";
const id = z.uuid(),
  key = { operation_key: id };
export const invoiceSchema = z
  .object({
    action: z.literal("invoice"),
    ...key,
    purchase_order_id: id,
    invoice_number: z.string().trim().min(1).max(80),
    invoice_date: z.iso.date(),
    due_date: z.iso.date(),
    subtotal_minor: minorMoney,
    tax_minor: minorMoney,
    delivery_minor: minorMoney,
    discount_minor: minorMoney,
  })
  .superRefine((v, ctx) => {
    if (v.due_date < v.invoice_date)
      ctx.addIssue({ code: "custom", message: "Due date cannot precede invoice date" });
    try {
      invoiceTotal(v);
    } catch (e) {
      ctx.addIssue({ code: "custom", message: e instanceof Error ? e.message : "Invalid total" });
    }
  });
export const reconcileAction = z.discriminatedUnion("action", [
  invoiceSchema,
  z.object({
    action: z.literal("return"),
    ...key,
    purchase_order_id: id,
    material_id: id,
    quantity: quantityText,
    reason: z.string().trim().min(1).max(500),
  }),
  z.object({
    action: z.enum(["payment", "refund", "credit"]),
    ...key,
    invoice_id: id,
    revision: z.number().int().positive(),
    amount_minor: minorMoney.refine((v) => v > 0),
    reference: z.string().trim().min(1).max(160),
  }),
]);
export const reconcileList = z.object({
  kind: z.enum(["invoices", "payments", "returns"]),
  q: z.string().max(100).default(""),
  page: z.number().int().min(0).max(10000).default(0),
});
export function invoiceTotal(v: {
  subtotal_minor: number;
  tax_minor: number;
  delivery_minor: number;
  discount_minor: number;
}) {
  for (const x of Object.values(v)) if (typeof x === "number") minorMoney.parse(x);
  const total =
    BigInt(v.subtotal_minor) +
    BigInt(v.tax_minor) +
    BigInt(v.delivery_minor) -
    BigInt(v.discount_minor);
  if (total < 1n || total > BigInt(Number.MAX_SAFE_INTEGER))
    throw new Error("Invoice total is outside supported limits");
  return Number(total);
}
export function invoiceBalance(v: {
  total_minor: number;
  credit_minor: number;
  paid_minor: number;
}) {
  return {
    outstanding: Math.max(0, v.total_minor - v.credit_minor - v.paid_minor),
    refund_due: Math.max(0, v.paid_minor + v.credit_minor - v.total_minor),
  };
}
export const reconcileRow = z.object({
  id,
  name: z.string(),
  date: z.string(),
  supplier: z.string(),
  total: z.number(),
  credit: z.number(),
  paid: z.number(),
  revision: z.number(),
  quantity: z.string(),
  material: z.string(),
  reference: z.string(),
  purchase_order_id: z.string(),
});
export function reconciliationSearch(s: Record<string, unknown>) {
  return {
    q: typeof s["q"] === "string" ? s["q"] : "",
    page: Math.max(0, Math.min(10000, Number(s["page"]) || 0)),
    kind: typeof s["kind"] === "string" ? s["kind"] : "invoices",
  };
}
