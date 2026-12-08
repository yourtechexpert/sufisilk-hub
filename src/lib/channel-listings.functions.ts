import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { channelListingInput, type ChannelListingRow } from "./channel-listings";
export const listChannelListings = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth])
  .inputValidator((v) => z.object({ page: z.number().int().min(0).max(1000) }).parse(v))
  .handler(async ({ context, data }) => {
    const { data: rows, error, count } = await (context.supabase.from("channel_listings" as never) as any)
      .select("id,variation_id,channel,channel_sku,title,description,category_mapping,status,revision,product_variations(sku)", { count: "exact" })
      .order("updated_at", { ascending: false }).order("id").range(data.page * 25, data.page * 25 + 24);
    if (error) throw new Error("Channel listings could not be loaded");
    return { total: (count as number | null) ?? 0, rows: ((rows ?? []) as any[]).map((r) => ({ id: r.id, variation_id: r.variation_id, sku: r.product_variations?.sku ?? "", channel: r.channel, channel_sku: r.channel_sku, title: r.title, description: r.description, category_mapping: r.category_mapping, status: r.status, revision: r.revision }) satisfies ChannelListingRow) };
  });
export const channelListingAction = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((v) => channelListingInput.parse(v))
  .handler(async ({ context, data }) => {
    const { data: id, error } = await context.supabase.rpc("channel_listing_action" as never, { p: data } as never);
    if (error) throw new Error(error.message.includes("required") ? "Add a channel SKU and title before marking ready." : "Listing refused. Check permissions, duplicates and whether someone else changed it first.");
    return { id: String(id) };
  });
