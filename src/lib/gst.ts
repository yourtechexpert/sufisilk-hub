import { z } from "zod";
const minorMoney = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);
const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export function gstinValid(value: string): boolean {
  if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(value)) return false;
  const state = Number(value.slice(0, 2));
  if (!((state >= 1 && state <= 38) || state === 97 || state === 99)) return false;
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const product = alphabet.indexOf(value.charAt(i)) * (i % 2 === 0 ? 1 : 2);
    sum += Math.floor(product / 36) + product % 36;
  }
  return alphabet.charAt((36 - sum % 36) % 36) === value.charAt(14);
}
export const gstinSchema = z.string().refine(gstinValid, "GSTIN format, state code or checksum is invalid; this does not verify portal status");
export const gstRule = z.object({
  id: z.uuid().optional(), revision: z.number().int().positive().optional(), name: z.string().min(1).max(160),
  classification: z.enum(["hsn", "sac"]), code: z.string().regex(/^([0-9]{4}|[0-9]{6}|[0-9]{8})$/),
  gst_bps: z.number().int().min(0).max(10000), cess_bps: z.number().int().min(0).max(10000),
  treatment: z.enum(["taxable", "nil", "exempt"]), pricing_mode: z.enum(["inclusive", "exclusive"]),
  effective_from: z.iso.date(), effective_until: z.union([z.iso.date(), z.literal("")]),
  approval_reference: z.string().max(2000), status: z.enum(["draft", "approved", "retired"]),
}).refine(v => !v.effective_until || v.effective_until >= v.effective_from, "Effective dates are inverted")
.refine(v => v.treatment === "taxable" || (v.gst_bps === 0 && v.cess_bps === 0), "Nil/exempt supplies must have zero rates")
.refine(v => v.status !== "approved" || v.approval_reference.trim().length > 0, "Accountant approval reference required");
export const gstPreviewInput = z.object({ date: z.iso.date(), place_of_supply: z.string().regex(/^[0-9]{2}$/),
  intra_tax: z.enum(["sgst", "utgst"]), ordinary_domestic: z.literal(true),
  lines: z.array(z.object({ rule_id: z.uuid(), amount_minor: minorMoney, discount_minor: minorMoney })).min(1).max(50),
}).refine(v=>Number(v.place_of_supply)>=1&&Number(v.place_of_supply)<=38,"Choose a valid ordinary GST state code");
export type TaxResult = { taxable_minor: number; gst_minor: number; cgst_minor: number; sgst_minor: number; utgst_minor: number; igst_minor: number; cess_minor: number; total_minor: number };
export function calculateGst(amount: number, discount: number, rule: z.infer<typeof gstRule>, intraState: boolean, intraTax: "sgst" | "utgst"): TaxResult {
  minorMoney.parse(amount); minorMoney.parse(discount); gstRule.parse(rule);
  if (discount > amount) throw new Error("Discount exceeds line price");
  const net = BigInt(amount - discount), rate = BigInt(rule.gst_bps), cessRate = BigInt(rule.cess_bps);
  const halfUp = (n: bigint, d: bigint) => (n + d / 2n) / d;
  const taxable = rule.pricing_mode === "inclusive" ? halfUp(net * 10000n, 10000n + rate + cessRate) : net;
  let gst = halfUp(taxable * rate, 10000n), cess = halfUp(taxable * cessRate, 10000n);
  // Allocate inclusive total tax proportionally; never create a negative rounding tax.
  if (rule.pricing_mode === "inclusive") {
    const totalTax = net - taxable;
    cess = rate + cessRate === 0n ? 0n : halfUp(totalTax * cessRate, rate + cessRate);
    gst = totalTax - cess;
  }
  const cgst = intraState ? gst / 2n : 0n, stateTax = intraState ? gst - cgst : 0n;
  const result = { taxable_minor: taxable, gst_minor: gst, cgst_minor: cgst,
    sgst_minor: intraState && intraTax === "sgst" ? stateTax : 0n,
    utgst_minor: intraState && intraTax === "utgst" ? stateTax : 0n,
    igst_minor: intraState ? 0n : gst, cess_minor: cess, total_minor: taxable + gst + cess };
  return Object.fromEntries(Object.entries(result).map(([key,value]) => { if (value < 0n || value > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error("Tax exceeds supported money limit"); return [key,Number(value)]; })) as TaxResult;
}
