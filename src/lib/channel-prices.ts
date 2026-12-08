import { z } from "zod";
import { inrToMinorUnits } from "./money";
export const CHANNELS = ["retail", "wholesale", "amazon", "flipkart", "myntra"] as const;
export const channelNames: Record<(typeof CHANNELS)[number], string> = { retail: "Retail", wholesale: "Wholesale", amazon: "Amazon India", flipkart: "Flipkart", myntra: "Myntra" };
export const channelPriceInput = z.object({
  action: z.enum(["save", "approve"]),
  id: z.string().uuid().optional(),
  revision: z.number().int().positive().optional(),
  variation_id: z.string().uuid().optional(),
  channel: z.enum(CHANNELS).optional(),
  price_minor: z.number().int().positive().max(100_000_000_000).optional(),
  min_quantity: z.number().int().min(1).max(100_000).optional(),
  notes: z.string().max(500).optional(),
}).refine((v) => v.action === "approve" ? !!v.id && !!v.revision : !!v.price_minor && (!!v.id || (!!v.variation_id && !!v.channel)), "Incomplete price");
export type ChannelPriceRow = { id: string; variation_id: string; sku: string; channel: string; price_minor: number; min_quantity: number; status: string; notes: string; revision: number };
/** Wholesale tiers: the highest minimum quantity the order meets wins; null when no approved tier applies. */
export function priceForQuantity(rows: Pick<ChannelPriceRow, "price_minor" | "min_quantity" | "status">[], quantity: number): number | null {
  const tier = rows.filter((r) => r.status === "approved" && r.min_quantity <= quantity).sort((a, b) => b.min_quantity - a.min_quantity)[0];
  return tier ? tier.price_minor : null;
}
export function parsePrice(text: string): number | null { const v = inrToMinorUnits(text); return v && v > 0 ? v : null; }
