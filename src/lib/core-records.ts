import { z } from "zod";
import { customerSchema, warehouseSchema, expenseSchema, quotationSchema, type RegisterKind } from "./registers";

const base = { id: z.uuid().optional(), revision: z.number().int().positive().optional(), name: z.string().trim().min(1).max(160) };
export const productDraftSchema = z.object({
  ...base, slug: z.string().max(180).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  product_type: z.string().regex(/^[a-z][a-z0-9_-]{0,39}$/),
  description: z.string().max(50000), short_description: z.string().max(2000),
});
export const supplierSchema = z.object({
  ...base, business_name: z.string().max(160), contact_person: z.string().max(120),
  email: z.union([z.email(), z.literal("")]), phone: z.string().max(40),
  category: z.string().max(100), notes: z.string().max(10000),
});
export const cmsDraftSchema = z.object({ id: z.uuid().optional(), revision: z.number().int().positive().optional(), title: z.string().min(1).max(160), content_key: z.string().regex(/^[a-z0-9][a-z0-9._/-]{0,179}$/), body: z.string().max(100000) });
export const MATERIAL_CATEGORIES = ["fragrance_oil","perfume_base","alcohol","carrier_oil","bottle","cap","sprayer","roll_on","uv_sticker","non_uv_sticker","box","seal","shipping","consumable"] as const;
export const MATERIAL_UNITS = ["kg","g","l","ml","pcs","pack","box"] as const;
/** Units stay as recorded: weight and volume are never converted into each other here. */
export const materialSchema = z.object({
  ...base, internal_code: z.string().trim().max(80).default(""), supplier_reference: z.string().max(500).default(""), perfume_product_id: z.union([z.uuid(),z.literal("")]).nullable().optional(), compatibility: z.string().max(10000).default(""), category: z.enum(MATERIAL_CATEGORIES, { message: "Choose a listed category" }), unit: z.enum(MATERIAL_UNITS, { message: "Unit must be kg, g, l, ml, pcs, pack or box" }),
  reorder_level: z.string().regex(/^([0-9]{1,9}(\.[0-9]{1,3})?)?$/, "Reorder level must be a number with up to 3 decimals"), notes: z.string().max(10000),
});
export const recordInput = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("products"), record: productDraftSchema }),
  z.object({ kind: z.literal("suppliers"), record: supplierSchema }),
  z.object({ kind: z.literal("cms_entries"), record: cmsDraftSchema }),
  z.object({ kind: z.literal("materials"), record: materialSchema }),
  z.object({ kind: z.literal("customers"), record: customerSchema }),
  z.object({ kind: z.literal("warehouses"), record: warehouseSchema }),
  z.object({ kind: z.literal("expenses"), record: expenseSchema }),
  z.object({ kind: z.literal("supplier_quotations"), record: quotationSchema }),
]);
export type RecordKind = "products" | "suppliers" | "cms_entries" | "materials" | RegisterKind;
export type CoreRow = { id: string; name: string; revision: number; status: string; values: Record<string, string> };
export const listInput = z.object({ kind: z.enum(["products", "suppliers", "cms_entries", "materials", "customers", "warehouses", "expenses", "supplier_quotations"]), q: z.string().max(100).default(""), page: z.number().int().min(0).max(10000).default(0) });
export function recordSearch(s: Record<string, unknown>) {
  return { q: typeof s["q"] === "string" ? s["q"] : "", page: typeof s["page"] === "number" && Number.isFinite(s["page"]) ? Math.max(0, Math.min(10000, Math.floor(s["page"]))) : 0 };
}