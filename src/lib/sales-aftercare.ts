import { z } from "zod";
import { minorMoney } from "./registers";
const id = z.uuid(),
  base = { operation_key: id };
export const aftercareAction = z.discriminatedUnion("action", [
  z
    .object({
      action: z.literal("request"),
      ...base,
      order_id: id,
      kind: z.enum(["customer", "rto"]),
      reason: z.string().trim().min(1).max(2000),
      lines: z
        .array(z.object({ variation_id: id, quantity: z.number().int().positive().max(1000000) }))
        .min(1)
        .max(50),
    })
    .refine(
      (v) => new Set(v.lines.map((l) => l.variation_id)).size === v.lines.length,
      "Choose each variation once",
    ),
  z.object({
    action: z.literal("receive"),
    ...base,
    id,
    revision: z.number().int().positive(),
    scans: z
      .array(
        z.object({ barcode: z.string().min(1).max(80), quantity: z.number().int().positive() }),
      )
      .min(1)
      .max(50),
  }),
  z.object({
    action: z.enum(["approve", "reject"]),
    ...base,
    id,
    revision: z.number().int().positive(),
    notes: z.string().trim().min(1).max(2000),
  }),
  z.object({ action: z.literal("cancel"), ...base, id, revision: z.number().int().positive() }),
  z
    .object({
      action: z.literal("cod"),
      ...base,
      order_id: id,
      gross_minor: minorMoney.refine((v) => v > 0),
      fee_minor: minorMoney,
      net_minor: minorMoney,
      reference: z.string().trim().min(1).max(160),
    })
    .refine(
      (v) => BigInt(v.gross_minor) === BigInt(v.fee_minor) + BigInt(v.net_minor),
      "Gross collection must equal bank remittance plus fee",
    ),
]);
export const aftercareList = z.object({
  kind: z.enum(["returns", "cod"]),
  q: z.string().max(100).default(""),
  page: z.number().int().min(0).max(10000).default(0),
});
export type AftercareRow = {
  id: string;
  name: string;
  status: string;
  revision: number;
  kind: string;
  date: string;
  amount: number;
  fee: number;
  net: number;
  reason: string;
  lines: { variation_id: string; sku: string; barcode: string; quantity: number }[];
};
