import { z } from "zod";
import { inrToMinorUnits } from "./money";

const variation = z.object({ sku: z.string().min(1), label: z.string().min(1), price: z.number().nonnegative(), salePrice: z.number().nonnegative().optional() }).passthrough();
const product = z.object({ id: z.string().min(1), name: z.string().min(1), slug: z.string().min(1), type: z.enum(["perfume", "attar", "combo"]), description: z.string(), shortDescription: z.string(), sizes: z.array(variation).min(1) }).passthrough();

/** Review only. Legacy prices and generated stock are never approved or treated as real inventory. */
export function reconcileLegacyProducts(input: unknown) {
  const products = z.array(product).max(1000).parse(input);
  const issues: string[] = [];
  const ids = new Set<string>(), slugs = new Set<string>(), skus = new Set<string>();
  const drafts = products.map((p) => {
    if (ids.has(p.id)) issues.push(`Duplicate product ID: ${p.id}`);
    if (slugs.has(p.slug)) issues.push(`Duplicate slug: ${p.slug}`);
    ids.add(p.id); slugs.add(p.slug);
    const variations = p.sizes.map((v) => {
      if (skus.has(v.sku)) issues.push(`Duplicate SKU: ${v.sku}`);
      skus.add(v.sku);
      const size = v.label.toLowerCase() === "gift box" ? "Gift box" : v.label.toUpperCase();
      const allowed = p.type === "perfume" ? ["50 ML", "100 ML"] : p.type === "attar" ? ["3 ML", "6 ML", "12 ML"] : ["Gift box"];
      if (!allowed.includes(size)) issues.push(`Unapproved size: ${v.sku} (${v.label})`);
      const price = inrToMinorUnits(String(v.salePrice ?? v.price));
      if (price === null) issues.push(`Invalid source price: ${v.sku}`);
      return { legacy_sku: v.sku, sku: v.sku, size, active: false, pricing_approved: false, selling_price_minor: null, source_price_minor: price, source_content: v };
    });
    return { legacy_id: p.id, name: p.name, slug: p.slug, product_type: p.type, description: p.description, short_description: p.shortDescription, status: "draft" as const, source_content: p, variations };
  });
  return { drafts, issues, productCount: products.length, variationCount: drafts.reduce((n, p) => n + p.variations.length, 0), canStage: issues.length === 0 };
}