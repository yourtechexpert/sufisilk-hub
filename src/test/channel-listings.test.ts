import { describe, expect, it } from "vitest";
import { channelListingInput, listingReady } from "@/lib/channel-listings";
describe("channel listings", () => {
  it("requires SKU and title to be ready", () => { expect(listingReady({ channel_sku: "", title: "Oud" })).toBe(false); expect(listingReady({ channel_sku: "AMZ-1", title: "Oud" })).toBe(true); });
  it("rejects unknown channels", () => expect(channelListingInput.safeParse({ action: "save", variation_id: crypto.randomUUID(), channel: "ebay", channel_sku: "", title: "", description: "", category_mapping: "" }).success).toBe(false));
});
