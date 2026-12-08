import { describe, expect, it } from "vitest";
import { priceForQuantity, parsePrice } from "@/lib/channel-prices";
const tiers = [{ price_minor: 50000, min_quantity: 1, status: "approved" }, { price_minor: 45000, min_quantity: 10, status: "approved" }, { price_minor: 40000, min_quantity: 50, status: "draft" }];
describe("channel prices", () => {
  it("uses the highest approved tier met", () => expect(priceForQuantity(tiers, 60)).toBe(45000));
  it("draft tiers never apply", () => expect(priceForQuantity([tiers[2]!], 60)).toBeNull());
  it("prices are exact paise", () => expect(parsePrice("499.99")).toBe(49999));
});
