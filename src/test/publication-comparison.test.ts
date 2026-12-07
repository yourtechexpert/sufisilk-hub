import { describe, it, expect } from "vitest";
import { publicationSchema } from "@/lib/publication";
import { quotationQuantityCost, indiaDate } from "@/lib/quotation-comparison";
const id = "00000000-0000-4000-8000-000000000001";
describe("public catalogue approvals", () => {
  it("requires real public image links", () => {
    expect(
      publicationSchema.safeParse({ action: "publish", id, revision: 1, images: [] }).success,
    ).toBe(false);
    expect(
      publicationSchema.safeParse({
        action: "publish",
        id,
        revision: 1,
        images: ["https://example.invalid/image.jpg"],
      }).success,
    ).toBe(true);
  });
  it("rejects private signed links", () => {
    expect(
      publicationSchema.safeParse({
        action: "publish",
        id,
        revision: 1,
        images: ["https://example.invalid/storage/v1/object/sign/media/image?token=private"],
      }).success,
    ).toBe(false);
  });
});
describe("supplier comparison", () => {
  it("does not price quantities below supplier minimum", () => {
    expect(quotationQuantityCost("3", "5", 125)).toBeNull();
    expect(quotationQuantityCost("5", "5", 125)).toBe(625);
  });
  it("retains exact three-decimal quotation arithmetic", () => {
    expect(quotationQuantityCost("3.125", "1", 125)).toBe(391);
  });
  it("uses the business date in India", () => {
    expect(indiaDate(new Date("2026-12-06T20:00:00Z"))).toBe("2026-12-07");
  });
});
