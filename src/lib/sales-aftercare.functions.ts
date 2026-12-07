import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { aftercareAction, aftercareList, type AftercareRow } from "./sales-aftercare";
import { searchTerm } from "./query-filters";
import { z } from "zod";
export const salesAftercareAction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => aftercareAction.parse(v))
  .handler(async ({ context, data }) => {
    const { data: id, error } = await context.supabase.rpc("sales_aftercare", { p: data });
    if (error)
      throw new Error(
        "Action refused. Check delivered/shipped status, eligible quantity, barcode counts, inspection notes, COD amounts, access and current revision.",
      );
    return { id };
  });
export const listAftercare = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => aftercareList.parse(v))
  .handler(async ({ context, data }) => {
    const { data: allowed, error: denied } = await context.supabase.rpc("has_permission", {
      p_permission: data.kind === "cod" ? "finance.view" : "orders.view",
    });
    if (denied || !allowed) throw new Error("Not authorized");
    const term = searchTerm(data.q);
    if (data.kind === "cod") {
      let query = context.supabase
        .from("cod_settlements")
        .select("*,orders(number)", { count: "exact" });
      if (term) query = query.ilike("reference", `%${term}%`);
      const {
        data: rows,
        count,
        error,
      } = await query
        .order("created_at", { ascending: false })
        .order("id")
        .range(data.page * 25, data.page * 25 + 24);
      if (error) throw new Error("COD records unavailable");
      return {
        total: count ?? 0,
        rows: (rows ?? []).map(
          (r) =>
            ({
              id: r.id,
              name: `ORD-${r.orders?.number ?? ""}`,
              status: "recorded",
              revision: 0,
              kind: "COD",
              date: r.created_at,
              amount: r.gross_minor,
              fee: r.fee_minor,
              net: r.net_minor,
              reason: r.reference,
              lines: [],
            }) satisfies AftercareRow,
        ),
      };
    }
    let query = context.supabase
      .from("sales_returns")
      .select("*,orders(number)", { count: "exact" });
    if (term) query = query.ilike("reason", `%${term}%`);
    const {
      data: rows,
      count,
      error,
    } = await query
      .order("created_at", { ascending: false })
      .order("id")
      .range(data.page * 25, data.page * 25 + 24);
    if (error) throw new Error("Returns unavailable");
    return {
      total: count ?? 0,
      rows: (rows ?? []).map(
        (r) =>
          ({
            id: r.id,
            name: `ORD-${r.orders?.number ?? ""}`,
            status: r.status,
            revision: r.revision,
            kind: r.kind,
            date: r.created_at,
            amount: r.refund_limit_minor,
            fee: 0,
            net: 0,
            reason: `${r.reason} ${r.quality_notes}`,
            lines: z
              .array(
                z.object({
                  variation_id: z.uuid(),
                  sku: z.string(),
                  barcode: z.string(),
                  quantity: z.number().int(),
                }),
              )
              .parse(r.lines),
          }) satisfies AftercareRow,
      ),
    };
  });
export const getReturnOrder = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => z.object({ id: z.uuid() }).parse(v))
  .handler(async ({ context, data }) => {
    const { data: row, error } = await context.supabase
      .from("orders")
      .select("id,lines,status,payment_method,total_minor,paid_minor")
      .eq("id", data.id)
      .single();
    if (error) throw new Error("Order unavailable");
    return {
      ...row,
      lines: z
        .array(
          z.object({
            variation_id: z.uuid(),
            sku: z.string(),
            barcode: z.string(),
            quantity: z.number().int(),
          }),
        )
        .parse(row.lines),
    };
  });
