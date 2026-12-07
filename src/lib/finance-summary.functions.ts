import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { financeDateRange, financeSummary } from "./finance-summary";
export const getFinanceSummary = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => financeDateRange.parse(v))
  .handler(async ({ context, data }) => {
    const { data: result, error } = await context.supabase.rpc("finance_summary", {
      p_from: data.from,
      p_to: data.to,
    });
    if (error) throw new Error("Finance summary unavailable or access restricted");
    return financeSummary.parse(result);
  });
