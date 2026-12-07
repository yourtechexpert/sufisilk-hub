import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { reconcileLegacyProducts } from "@/lib/catalogue-reconciliation";

const example = { id: "original", slug: "original", name: "Original", type: "perfume", description: " Full original content\n", shortDescription: "Original", sizes: [{ sku: "ORIGINAL-50", label: "50 ml", price: 1099, stock: 999, inStock: true }] };
describe("storefront migration reconciliation", () => {
  it("keeps legacy identifiers and full text while refusing to approve price or inventory", () => {
    const draft = reconcileLegacyProducts([example]).drafts[0];
    expect(draft?.legacy_id).toBe("original"); expect(draft?.description).toBe(example.description);
    expect(draft?.status).toBe("draft"); expect(draft?.variations[0]?.selling_price_minor).toBeNull();
    expect(draft?.variations[0]?.source_price_minor).toBe(109900);
    expect(draft?.variations[0]?.pricing_approved).toBe(false);
    expect(draft?.variations[0]).not.toHaveProperty("stock");
  });
  it("rejects duplicate IDs, slugs and SKUs across the full source", () => {
    const report = reconcileLegacyProducts([example, example]);
    expect(report.canStage).toBe(false); expect(report.issues).toHaveLength(3);
  });
  it("flags retired perfume sizes without silently changing them", () => {
    const report = reconcileLegacyProducts([{ ...example, sizes: [{ sku: "ORIGINAL-30", label: "30 ml", price: 999 }] }]);
    expect(report.canStage).toBe(false); expect(report.drafts[0]?.variations[0]?.size).toBe("30 ML");
  });
  it("reconciles the exact GitHub-matched source package without publishing it", () => {
    const snapshot: { products: unknown; source_commit: string; collections: unknown[]; media: Record<string, unknown> } = JSON.parse(readFileSync("docs/migration/storefront-source.json", "utf8"));
    const report = reconcileLegacyProducts(snapshot.products);
    expect(snapshot.source_commit).toBe("6b2bc2fbcbf70d0b539c5f7394db6a3261519e6d");
    expect(report.issues).toEqual([]); expect(report.productCount).toBe(48); expect(report.variationCount).toBe(103);
    expect(snapshot.collections).toHaveLength(17); expect(Object.keys(snapshot.media)).toHaveLength(4);
    expect(report.drafts.every((p) => p.status === "draft")).toBe(true);
  });
});