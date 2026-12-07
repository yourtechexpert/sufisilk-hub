import { z } from "zod";

// An explicit public allowlist: unknown/private fields are stripped, not spread into DTOs.
const publicVariation = z.object({
  id: z.string().min(1), sku: z.string().min(1), size: z.string().min(1),
  active: z.boolean(), selling_price_minor: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
  available: z.boolean(),
});
const publicProduct = z.object({
  id: z.string().min(1), slug: z.string().min(1), name: z.string().min(1),
  status: z.enum(["draft", "published", "archived"]), description: z.string(),
  images: z.array(z.string().url().refine((url) => url.startsWith("https://"))),
  variations: z.array(publicVariation),
});
export type PublicProduct = Omit<z.infer<typeof publicProduct>, "status">;

/** Preparation only: callers still need approved publication rules and database authorization. */
export function toPublicProduct(input: unknown): PublicProduct | null {
  const product = publicProduct.parse(input);
  if (product.status !== "published") return null;
  return {
    id: product.id, slug: product.slug, name: product.name, description: product.description,
    images: product.images, variations: product.variations.filter((variation) => variation.active),
  };
}