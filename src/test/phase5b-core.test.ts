import { describe, expect, it } from "vitest";
import { cn } from "@/lib/utils";
import { barcodeProblem, isValidGtin, labelProblem, scannerValue } from "@/lib/barcodes";
import { convertMaterialQuantity, quantityCostMinorUnits, totalBatchCostMinorUnits } from "@/lib/material-quantity";
import { toPublicProduct } from "@/lib/storefront-contract";

describe("class merger null regression", () => {
  it("handles null class values without making the imported clsx callable nullable", () => {
    expect(cn(null, undefined, false, "p-2", "p-4")).toBe("p-4");
  });
});
describe("barcode preparation", () => {
  it("validates retail EAN-13 checksums without generating identifiers", () => {
    expect(isValidGtin("4006381333931")).toBe(true);
    expect(isValidGtin("4006381333932")).toBe(false);
    expect(isValidGtin("SS-PER-001-050")).toBe(false);
  });
  it("keeps existing internal identifiers intact and rejects control characters", () => {
    expect(barcodeProblem("SS-PER-001-050")).toBeNull();
    expect(barcodeProblem("existing_SKU-7")).toBeNull();
    expect(barcodeProblem("sku\nother")).not.toBeNull();
    expect(scannerValue("existing_SKU-7\r\n")).toBe("existing_SKU-7");
  });
  it("rejects invalid print dimensions and unbounded copies", () => {
    expect(labelProblem({ width: 50, height: 30, copies: 2 })).toBeNull();
    expect(labelProblem({ width: Number.NaN, height: 30, copies: 2 })).not.toBeNull();
    expect(labelProblem({ width: 50, height: 30, copies: 101 })).not.toBeNull();
  });
});
describe("material-specific exact conversions", () => {
  it("converts kilograms to grams exactly", () => {
    expect(convertMaterialQuantity("1.25", "kg", "g")).toEqual({ numerator: 125000n, denominator: 100n });
  });
  it("never assumes one kilogram equals one litre", () => {
    expect(() => convertMaterialQuantity("1", "kg", "l")).toThrow("density");
    const result = convertMaterialQuantity("1", "kg", "l", { densityGPerMl: "0.8" });
    expect(result.numerator * 100n / result.denominator).toBe(125n);
  });
  it("requires per-material pack contents and rejects mass-to-piece conversions", () => {
    expect(() => convertMaterialQuantity("2", "pack", "piece")).toThrow();
    expect(convertMaterialQuantity("2", "pack", "piece", { piecesPerPack: "12" })).toEqual({ numerator: 24n, denominator: 1n });
    expect(() => convertMaterialQuantity("1", "kg", "piece")).toThrow();
  });
  it("calculates costs in exact integer minor units without floats", () => {
    const kg = convertMaterialQuantity("125", "g", "kg");
    expect(quantityCostMinorUnits(kg, 123456)).toBe(15432);
    expect(quantityCostMinorUnits({ numerator: 1n, denominator: 2n }, 1)).toBe(1);
    expect(totalBatchCostMinorUnits([15432, 2500, 500])).toBe(18432);
    expect(() => totalBatchCostMinorUnits([Number.MAX_SAFE_INTEGER, 1])).toThrow();
  });
});
describe("public catalogue allowlist", () => {
  const product = {
    id: "test-product", slug: "test-product", name: "Isolated test product", status: "published",
    description: "Test description", images: ["https://example.com/approved.jpg"], supplier_name: "PRIVATE",
    original_supplier_fragrance: "PRIVATE", manufacturing_cost_minor: 777,
    variations: [
      { id: "test-50", sku: "TEST-50", size: "50 ML", active: true, selling_price_minor: 10000, available: true, manufacturing_cost_minor: 888 },
      { id: "test-100", sku: "TEST-100", size: "100 ML", active: false, selling_price_minor: 15000, available: false },
    ],
  };
  it("never returns unpublished products", () => {
    expect(toPublicProduct({ ...product, status: "draft" })).toBeNull();
    expect(toPublicProduct({ ...product, status: "archived" })).toBeNull();
  });
  it("excludes inactive variations and private supplier/manufacturing information", () => {
    const result = toPublicProduct(product);
    expect(result?.variations.map((variation) => variation.id)).toEqual(["test-50"]);
    expect(result).not.toHaveProperty("supplier_name");
    expect(result).not.toHaveProperty("original_supplier_fragrance");
    expect(result).not.toHaveProperty("manufacturing_cost_minor");
    expect(result?.variations[0]).not.toHaveProperty("manufacturing_cost_minor");
  });
  it("rejects unsafe media URLs and floating point prices", () => {
    expect(() => toPublicProduct({ ...product, images: ["javascript:alert(1)"] })).toThrow();
    expect(() => toPublicProduct({ ...product, variations: [{ ...product.variations[0], selling_price_minor: 1.25 }] })).toThrow();
  });
});