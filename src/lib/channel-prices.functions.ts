import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { channelPriceInput, type ChannelPriceRow } from "./channel-prices";
export const listChannelPrices = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth])
  .inputValidator((v) => z.object({ page: z.number().int().min(0).max(1000) }).parse(v))
  .handler(async ({ context, data }) => {
    const { data: rows, error, count } = await context.supabase.from("variation_channel_prices")
      .select("id,variation_id,channel,price_minor,min_quantity,status,notes,revision,product_variations(sku)", { count: "exact" })
      .order("created_at", { ascending: false }).order("id").range(data.page * 25, data.page * 25 + 24);
    if (error) throw new Error("Channel prices could not be loaded");
    return { total: count ?? 0, rows: (rows ?? []).map((r) => ({ id: r.id, variation_id: r.variation_id, sku: (r.product_variations as { sku: string } | null)?.sku ?? "", channel: r.channel, price_minor: r.price_minor, min_quantity: r.min_quantity, status: r.status, notes: r.notes, revision: r.revision }) satisfies ChannelPriceRow) };
  });
export const saveChannelPrice = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((v) => channelPriceInput.parse(v))
  .handler(async ({ context, data }) => {
    const { data: id, error } = await context.supabase.rpc("channel_price_action" as never, { p: data } as never);
    if (error) throw new Error("Price refused. Check permissions, duplicates and whether someone else changed it first.");
    return { id: String(id) };
  });
