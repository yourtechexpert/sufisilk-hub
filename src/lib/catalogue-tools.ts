import { z } from "zod";
import { productDraftSchema } from "./core-records";
import {catalogueImportRecord} from "./catalogue-import-schema";
import { publicImageUrl } from "./publication";
const names = z.array(z.string().min(1).max(160)).max(50);
export const catalogueDetails = z.object({
  categories: names.default([]),
  collections: names.default([]),
  fragrance_families: names.default([]),
  fragrance_notes: names.default([]),
  attributes: names.default([]),
  images: z.array(publicImageUrl).max(50).default([]),
  gender: z.string().max(160).default(""),
  ingredients: z.string().max(50000).default(""),
  hsn: z
    .string()
    .regex(/^([0-9]{4}|[0-9]{6}|[0-9]{8})?$/)
    .default(""),
  gst_bps: z.number().int().min(0).max(10000).optional(),
  seo_title: z.string().max(160).default(""),
  seo_description: z.string().max(500).default(""),
});
export const catalogueDetailsSave = z.object({
  id: z.uuid(),
  revision: z.number().int().positive(),
  details: catalogueDetails,
});
export const catalogueBulk = z
  .object({ operation_key: z.uuid(), records: z.array(catalogueDetailsSave).min(1).max(50) })
  .refine(
    (v) => new Set(v.records.map((r) => r.id)).size === v.records.length,
    "Choose each product once",
  );
export const catalogueBatch = z
  .object({ operation_key: z.uuid(), records: z.array(catalogueImportRecord).min(1).max(50) })
  .superRefine((v, ctx) => {
    if (new Set(v.records.map((r) => r.slug)).size !== v.records.length)
      ctx.addIssue({ code: "custom", message: "Duplicate slugs" });
    if (new TextEncoder().encode(JSON.stringify(v.records)).length > 3000000)
      ctx.addIssue({ code: "custom", message: "Batch exceeds 3 MB" });
    for (const r of v.records)
      if (r.id && !r.revision)
        ctx.addIssue({ code: "custom", message: "Existing products require expected revisions" });
  });
export const catalogueLifecycle = z.discriminatedUnion("action", [
  z.object({ action: z.literal("archive"), id: z.uuid(), revision: z.number().int().positive() }),
  z.object({
    action: z.literal("duplicate"),
    id: z.uuid(),
    revision: z.number().int().positive(),
    name: z.string().min(1).max(160),
    slug: z
      .string()
      .max(180)
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  }),
]);
export const cataloguePage = z.object({
  q: z.string().max(100).default(""),
  page: z.number().int().min(0).max(10000).default(0),
});
export const CATALOGUE_COLUMNS = [
  "id",
  "revision",
  "name",
  "slug",
  "product_type",
  "short_description",
  "description",
] as const;
export type CatalogueRow = z.infer<typeof productDraftSchema> & {
  id: string;
  revision: number;
  status: string;
  details: z.infer<typeof catalogueDetails>;
};
