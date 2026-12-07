import { z } from "zod";
import { minorMoney, quantityText } from "./registers";
const id = z.uuid();
export const supplierToken = z.string().regex(/^[A-Za-z0-9_-]{43}$/);
export const requestCreate = z
  .object({
    action: z.literal("create"),
    supplier_id: id,
    title: z.string().trim().min(1).max(160),
    days: z.number().int().min(1).max(30),
    items: z
      .array(z.object({ material_id: id, quantity: quantityText }))
      .min(1)
      .max(50),
  })
  .refine(
    (v) => new Set(v.items.map((x) => x.material_id)).size === v.items.length,
    "Choose each material once",
  );
export const requestAction = z.discriminatedUnion("action", [
  requestCreate,
  z.object({ action: z.literal("revoke"), id, revision: z.number().int().positive() }),
  z.object({
    action: z.literal("review"),
    id,
    revision: z.number().int().positive(),
    accept_prices: z.boolean(),
    notes: z.string().max(2000),
  }),
]);
export const responseLine = z
  .object({
    material_id: id,
    unit_price_minor: minorMoney.nullable(),
    minimum_quantity: quantityText.nullable(),
    valid_until: z.iso.date().nullable(),
    supplier_fragrance_name: z.string().max(160),
    remarks: z.string().max(1000),
  })
  .refine(
    (v) => v.unit_price_minor === null || (v.minimum_quantity !== null && v.valid_until !== null),
    "A suggested price needs minimum quantity and validity",
  );
export const supplierResponse = z.object({
  lines: z.array(responseLine).min(1).max(50),
  remarks: z.string().max(2000),
});
export const requestItem = z.object({
  material_id: id,
  name: z.string(),
  unit: z.string(),
  quantity: z.string(),
  reference_price_minor: minorMoney.nullable(),
  reference_fragrance_name: z.string(),
});
export const supplierRequestView = z.object({
  title: z.string(),
  items: z.array(requestItem),
  status: z.string(),
  expires_at: z.string(),
});
export const requestRow = z.object({
  id,
  supplier_id: id,
  title: z.string(),
  items: z.array(requestItem),
  expires_at: z.string(),
  status: z.string(),
  revision: z.number(),
  suppliers: z.object({ name: z.string() }).nullable(),
  quotation_responses: z.array(
    z.object({
      lines: z.array(
        z.object({
          material_id: id,
          unit_price_minor: minorMoney.nullable(),
          minimum_quantity: z
            .union([z.string(), z.number()])
            .transform(String)
            .pipe(quantityText)
            .nullable(),
          valid_until: z.iso.date().nullable(),
          supplier_fragrance_name: z.string(),
          remarks: z.string(),
        }),
      ),
      remarks: z.string(),
      review_notes: z.string(),
    }),
  ),
});
export const purchasingList = z.object({
  q: z.string().max(100).default(""),
  page: z.number().int().min(0).max(10000).default(0),
});
export type SupplierRequestView = z.infer<typeof supplierRequestView>;
export type RequestRow = z.infer<typeof requestRow>;
/** Fragment tokens never travel in the page URL's HTTP request or Referer. */
export function supplierLink(origin: string, token: string) {
  supplierToken.parse(token);
  return `${new URL(origin).origin}/supplier-quote#${token}`;
}
