import { describe, expect, it } from "vitest";
import { labelPreset } from "@/lib/barcodes";

describe("approved sticker sizes", () => {
  it("100 ML perfume sticker is 62 × 80 mm", () => expect(labelPreset("perfume-100")).toMatchObject({ width: 62, height: 80 }));
  it("50 ML perfume sticker is 48 × 65 mm", () => expect(labelPreset("perfume-50")).toMatchObject({ width: 48, height: 65 }));
  it("custom has no fixed size", () => expect(labelPreset("custom")).toBeNull());
});
