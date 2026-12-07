import { z } from "zod";
import { minorMoney } from "./registers";
import { gstinSchema } from "./gst";
const id = z.uuid();
export const legalSettings = z
  .object({
    action: z.literal("settings"),
    revision: z.number().int().positive(),
    legal_name: z.string().min(1).max(160),
    address: z.string().min(1).max(2000),
    gstin: gstinSchema,
    state_code: z.string().regex(/^[0-9]{2}$/),
    invoice_prefix: z.string().regex(/^[A-Z0-9]{1,3}$/),
    credit_prefix: z.string().regex(/^[A-Z0-9]{1,3}$/),
    signature_name: z.string().min(1).max(160),
  })
  .refine((v) => v.gstin.slice(0, 2) === v.state_code, "GSTIN must match seller state code");
export const documentAction = z.discriminatedUnion("action", [
  legalSettings,
  z.object({
    action: z.literal("invoice"),
    operation_key: id,
    order_id: id,
    ordinary_domestic: z.literal(true),
    recipient_state_code: z.string().regex(/^[0-9]{2}$/),
    recipient_state_name: z.string().min(1).max(160),
    delivery_address: z.string().min(1).max(2000),
  }),
  z.object({
    action: z.literal("credit"),
    operation_key: id,
    invoice_id: id,
    revision: z.number().int().positive(),
    amount_minor: minorMoney.refine((v) => v > 0),
    reason: z.string().trim().min(1).max(2000),
  }),
]);
export const documentList = z.object({
  kind: z.enum(["invoices", "credits"]),
  q: z.string().max(100).default(""),
  page: z.number().int().min(0).max(10000).default(0),
});
export const sellerView = z.object({
  trade_name: z.string().optional(),
  signatory_designation: z.string().optional(),
  legal_name: z.string(),
  address: z.string(),
  gstin: z.string(),
  state_code: z.string(),
  signature_name: z.string(),
});
export const invoiceSnapshot = z.object({
  seller: sellerView,
  recipient: z.object({
    name: z.string(),
    address: z.string(),
    gstin: z.string(),
    state_code: z.string(),
    state_name: z.string(),
    delivery_address: z.string(),
  }),
  lines: z.array(
    z.object({
      variation_id: id,
      sku: z.string(),
      name: z.string(),
      hsn: z.string(),
      uqc: z.string(),
      quantity: z.number().int(),
      unit_price_minor: minorMoney,
      tax_bps: z.number().int(),
      subtotal_minor: minorMoney,
      cgst_minor: minorMoney,
      sgst_minor: minorMoney,
      utgst_minor: minorMoney.optional(),
      igst_minor: minorMoney,
      tax_minor: minorMoney,
    }),
  ),
  order_number: z.string(),
  channel: z.string(),
  payment_method: z.string(),
  reverse_charge: z.boolean(),
  total_minor: minorMoney,
});
export type InvoiceSnapshot = z.infer<typeof invoiceSnapshot>;
export function splitGst(tax: number, intraState: boolean) {
  minorMoney.parse(tax);
  return intraState
    ? { cgst: Math.floor(tax / 2), sgst: tax - Math.floor(tax / 2), igst: 0 }
    : { cgst: 0, sgst: 0, igst: tax };
}
export function financialYear(date: string) {
  z.iso.date().parse(date);
  const y = Number(date.slice(0, 4)) - (Number(date.slice(5, 7)) < 4 ? 1 : 0);
  return `${String(y).slice(-2)}${String(y + 1).slice(-2)}`;
}
