import { z } from "zod";
export const lowStockInput = z.object({ q: z.string().max(100).default(""), page: z.number().int().min(0).max(10000).default(0) });
export const lowStockRow = z.object({ id: z.string(), name: z.string(), internal_code: z.string(), category: z.string(), unit: z.string(), reorder_level: z.string(), on_hand: z.string(), shortfall: z.string() });
export const lowStockResult = z.object({ total: z.number(), rows: z.array(lowStockRow) });
/** A material needs reordering when its on-hand total is at or below its reorder level. */
export function needsReorder(onHand: string, reorder: string): boolean {
  if (reorder.trim() === "") return false;
  const a = Number(onHand), b = Number(reorder);
  return Number.isFinite(a) && Number.isFinite(b) && a <= b;
}
