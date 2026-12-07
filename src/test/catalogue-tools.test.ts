import { workbookRowsToPreview } from "@/lib/excel-preview";
import { describe, it, expect } from "vitest";
import { catalogueDetails, catalogueBatch, catalogueBulk } from "@/lib/catalogue-tools";
import { parseCsv, validateCataloguePreview, createCsv } from "@/lib/import-export";
const id = "00000000-0000-4000-8000-000000000001";
describe("catalogue preservation and bulk rules", () => {
  it("preserves every original description character in CSV draft validation", () => {
    const text = 'Full original\nSecond line, with "quotes" and punctuation.';
    const p = parseCsv(
      createCsv(
        ["name", "slug", "product_type", "short_description", "description"],
        [["  Original name  ", "original", "perfume", "Short", text]],
      ),
    );
    expect(validateCataloguePreview(p).records[0]?.record.description).toBe(text);
    expect(validateCataloguePreview(p).records[0]?.record.name).toBe("  Original name  ");
  });
  it("detects duplicate slugs against unselected rows and retains original row numbers", () => {
    const p = parseCsv(
      "name,slug,product_type,short_description,description\nA,same,perfume,,Full A\nB,same,perfume,,Full B",
    );
    const check = validateCataloguePreview(p, [1]);
    expect(check.issues).toContainEqual({
      row: 3,
      field: "slug",
      message: "Duplicate slug in this file",
    });
  });
  it("requires expected revisions for existing draft edits", () => {
    const p = parseCsv(
      `id,name,slug,product_type,short_description,description\n${id},A,original,perfume,,Full`,
    );
    expect(validateCataloguePreview(p).issues.some((i) => i.field === "revision")).toBe(true);
    expect(
      catalogueBatch.safeParse({
        operation_key: id,
        records: [
          {
            id,
            name: "A",
            slug: "a",
            product_type: "perfume",
            description: "",
            short_description: "",
          },
        ],
      }).success,
    ).toBe(false);
  });
  it("requires permanent public images and valid HSN without inventing GST", () => {
    expect(catalogueDetails.parse({}).gst_bps).toBeUndefined();
    expect(
      catalogueDetails.safeParse({ images: ["https://user:secret@example.invalid/a.png"] }).success,
    ).toBe(false);
    expect(catalogueDetails.safeParse({ hsn: "invalid" }).success).toBe(false);
    expect(catalogueDetails.parse({ hsn: "330300", gst_bps: 1800 }).gst_bps).toBe(1800);
  });
  it("rejects duplicate products and bounds imports to 50", () => {
    const record = { id, revision: 1, details: {} };
    expect(catalogueBulk.safeParse({ operation_key: id, records: [record, record] }).success).toBe(
      false,
    );
    expect(
      catalogueBatch.safeParse({
        operation_key: id,
        records: Array.from({ length: 51 }, (_, i) => ({
          name: `A${i}`,
          slug: `a-${i}`,
          product_type: "perfume",
          description: "",
          short_description: "",
        })),
      }).success,
    ).toBe(false);
  });
});

describe("Excel text preservation", () => {
  it("preserves text including leading zeros and full multiline content", () => {
    const p = workbookRowsToPreview([
      ["name", "slug", "product_type", "short_description", "description", "revision"],
      ["001 Original", "original", "perfume", "", "Full\nOriginal", 3],
    ]);
    expect(p.rows[0]?.["name"]).toBe("001 Original");
    expect(p.rows[0]?.["description"]).toBe("Full\nOriginal");
    expect(p.rows[0]?.["revision"]).toBe("3");
  });
  it("refuses numeric catalogue content instead of silently changing formatting", () =>
    expect(workbookRowsToPreview([["name"], [123]]).issues).toHaveLength(1));
  it("rejects duplicate workbook headers", () =>
    expect(() => workbookRowsToPreview([["name", "name"]])).toThrow());
});
