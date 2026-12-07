import { z } from "zod";
export const financeDateRange = z
  .object({ from: z.iso.date(), to: z.iso.date() })
  .refine(
    (v) => v.to >= v.from && (Date.parse(v.to) - Date.parse(v.from)) / 86400000 <= 366,
    "Choose an ordered date range of at most one year",
  );
const amount = z.string().regex(/^[0-9]+$/);
export const financeSummary = z.object({
  dispatched_value_minor: amount,
  approved_return_value_minor: amount,
  recorded_receipts_minor: amount,
  recorded_refunds_minor: amount,
  expenses_minor: amount,
  cod_remittance_minor: amount,
  cod_fees_minor: amount,
  supplier_outstanding_minor: amount,
  supplier_refund_due_minor: amount,
  cgst_minor: amount,
  sgst_minor: amount,
  utgst_minor: amount.default("0"),
  igst_minor: amount,
  channels: z.array(
    z.object({ channel: z.string(), order_count: z.number().int(), dispatched_minor: amount }),
  ),
});
export function formatAggregateMinor(value: string) {
  const n = BigInt(value);
  const m = n < 0n ? -n : n;
  return `${n < 0n ? "−" : ""}INR ${m / 100n}.${String(m % 100n).padStart(2, "0")}`;
}
export function financeSearch(s: Record<string, unknown>) {
  return {
    from: typeof s["from"] === "string" ? s["from"] : "",
    to: typeof s["to"] === "string" ? s["to"] : "",
  };
}
