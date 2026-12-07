import { formatAggregateMinor, financeDateRange } from "@/lib/finance-summary";
import { describe, it, expect, vi, afterEach } from "vitest";
import { legalSettings, splitGst, financialYear } from "@/lib/documents";
import { makeDocumentPdf } from "@/lib/document-files";
import { PDFDocument } from "pdf-lib";
import { Blob as NodeBlob } from "node:buffer";
import { readFileSync } from "node:fs";
afterEach(() => vi.unstubAllGlobals());
describe("invoice financial rules", () => {
  it("uses April-start financial years", () => {
    expect(financialYear("2026-03-31")).toBe("2526");
    expect(financialYear("2026-04-01")).toBe("2627");
  });
  it("preserves total tax when splitting odd paise within a state", () => {
    expect(splitGst(101, true)).toEqual({ cgst: 50, sgst: 51, igst: 0 });
    expect(splitGst(101, false)).toEqual({ cgst: 0, sgst: 0, igst: 101 });
  });
  it("requires actual legal names and state-matching GSTIN", () => {
    expect(
      legalSettings.safeParse({
        action: "settings",
        revision: 1,
        legal_name: "",
        address: "",
        gstin: "",
        state_code: "",
        invoice_prefix: "INV",
        credit_prefix: "CN",
        signature_name: "",
      }).success,
    ).toBe(false);
  });
});
describe("document output", () => {
  it("generates multi-page downloadable PDF bytes without trimming long content", async () => {
    vi.stubGlobal("Blob", NodeBlob);
    const bytes = readFileSync(
      "node_modules/@fontsource/noto-sans/files/noto-sans-latin-400-normal.woff",
    );
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(bytes)),
    );
    const blob = await makeDocumentPdf("Invoice", [
      {
        title: "Original text",
        lines: Array.from(
          { length: 150 },
          (_, i) => `Line ${i}: full original customer content remains here.`,
        ),
      },
    ]);
    expect(blob.type).toBe("application/pdf");
    const doc = await PDFDocument.load(new Uint8Array(await blob.arrayBuffer()));
    expect(doc.getPageCount()).toBeGreaterThan(1);
  });
  it("refuses unsupported glyphs rather than silently losing original content", async () => {
    vi.stubGlobal("Blob", NodeBlob);
    const bytes = readFileSync(
      "node_modules/@fontsource/noto-sans/files/noto-sans-latin-400-normal.woff",
    );
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(bytes)),
    );
    await expect(makeDocumentPdf("Original", [{ title: "Text", lines: ["漢字"] }])).rejects.toThrow(
      "original text",
    );
  });
});

describe("recorded finance summary", () => {
  it("preserves paise even when aggregate totals exceed safe numeric money limits", () =>
    expect(formatAggregateMinor("90071992547409921")).toBe("INR 900719925474099.21"));
  it("bounds inclusive report ranges and rejects inverted dates", () => {
    expect(financeDateRange.safeParse({ from: "2026-12-07", to: "2026-12-06" }).success).toBe(
      false,
    );
    expect(financeDateRange.safeParse({ from: "2025-01-01", to: "2026-12-07" }).success).toBe(
      false,
    );
  });
});
