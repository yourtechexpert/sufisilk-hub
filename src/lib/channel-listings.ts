import { z } from "zod";
export const LISTING_CHANNELS = ["website", "amazon", "flipkart", "myntra"] as const;
export const LISTING_CHANNEL_LABELS: Record<(typeof LISTING_CHANNELS)[number], string> = { website: "SUFISILK website", amazon: "Amazon India", flipkart: "Flipkart", myntra: "Myntra" };
export const channelListingInput = z.discriminatedUnion("action", [
  z.object({ action: z.literal("save"), id: z.uuid().optional(), revision: z.number().int().optional(), variation_id: z.uuid(), channel: z.enum(LISTING_CHANNELS), channel_sku: z.string().trim().max(120), title: z.string().max(500), description: z.string().max(20000), category_mapping: z.string().max(500) }),
  z.object({ action: z.enum(["ready", "pause"]), id: z.uuid(), revision: z.number().int() }),
]);
/** A listing can be marked ready only with a channel SKU and a title. */
export function listingReady(l: { channel_sku: string; title: string }): boolean { return l.channel_sku.trim() !== "" && l.title.trim() !== ""; }
export type ChannelListingRow = { id: string; variation_id: string; sku: string; channel: string; channel_sku: string; title: string; description: string; category_mapping: string; status: string; revision: number };
