import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { lowStockInput, lowStockResult } from "./low-stock";
export const lowStockPage = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((v) => lowStockInput.parse(v)).handler(async ({ context, data }) => {
  const { data: result, error } = await context.supabase.rpc("low_stock_page" as never, { p_q: data.q, p_page: data.page } as never);
  if (error) throw new Error("Low-stock alerts could not be loaded. Check your inventory permission.");
  return lowStockResult.parse(result);
});
