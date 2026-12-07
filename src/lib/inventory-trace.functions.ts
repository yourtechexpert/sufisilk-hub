import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { traceAction, traceList, type TraceRow } from "./inventory-trace";
import { searchTerm } from "./query-filters";
import { z } from "zod";
export const inventoryTraceAction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => traceAction.parse(v))
  .handler(async ({ context, data }) => {
    const { data: id, error } = await context.supabase.rpc("inventory_trace_action", { p: data });
    if (error)
      throw new Error(
        "Action refused. Check permission, zero-stock activation, lot selection, latest revision and whether stock changed after counting.",
      );
    return { id };
  });
export const listInventoryTrace = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => traceList.parse(v))
  .handler(async ({ context, data }) => {
    const { data: allowed, error: denied } = await context.supabase.rpc("has_permission", {
      p_permission: "inventory.view",
    });
    if (denied || !allowed) throw new Error("Not authorized");
    const term = searchTerm(data.q);
    if (data.kind === "lots") {
      let query = context.supabase
        .from("material_lots")
        .select("*,materials(name,unit),lot_balances(quantity,warehouses(name))", {
          count: "exact",
        });
      if (term) query = query.ilike("lot_code", `%${term}%`);
      const {
        data: rows,
        count,
        error,
      } = await query
        .order("created_at", { ascending: false })
        .order("id")
        .range(data.page * 25, data.page * 25 + 24);
      if (error) throw new Error("Lots unavailable");
      return {
        total: count ?? 0,
        rows: (rows ?? []).map(
          (r) =>
            ({
              id: r.id,
              name: r.lot_code,
              material: r.materials?.name ?? "Material",
              unit: r.materials?.unit ?? "",
              warehouse: r.lot_balances
                .map((b) => `${b.warehouses?.name ?? "Warehouse"}: ${b.quantity}`)
                .join(" · "),
              quantity: "",
              status: r.quality_status,
              revision: r.revision,
              source: r.purchase_order_id,
              date: r.expiry_date ?? "No expiry supplied",
              notes: r.quality_notes,
            }) satisfies TraceRow,
        ),
      };
    }
    if (data.kind === "counts") {
      let query = context.supabase
        .from("stock_counts")
        .select("*,materials(name,unit),warehouses(name),material_lots(lot_code)", {
          count: "exact",
        });
      if (term) query = query.ilike("reason", `%${term}%`);
      const {
        data: rows,
        count,
        error,
      } = await query
        .order("created_at", { ascending: false })
        .order("id")
        .range(data.page * 25, data.page * 25 + 24);
      if (error) throw new Error("Counts unavailable");
      return {
        total: count ?? 0,
        rows: (rows ?? []).map(
          (r) =>
            ({
              id: r.id,
              name: r.material_lots?.lot_code ?? "Untracked material",
              material: r.materials?.name ?? "Material",
              unit: r.materials?.unit ?? "",
              warehouse: r.warehouses?.name ?? "Warehouse",
              quantity: `System ${r.snapshot_quantity} → counted ${r.counted_quantity}`,
              status: r.status,
              revision: r.revision,
              source: r.material_id,
              date: r.created_at,
              notes: r.reason,
            }) satisfies TraceRow,
        ),
      };
    }
    let query = context.supabase
      .from("lot_movements")
      .select(
        "*,material_lots!inner(lot_code,materials(name,unit)),stock_movements(reason,source_id,warehouses(name))",
        { count: "exact" },
      );
    if (term) query = query.ilike("material_lots.lot_code", `%${term}%`);
    const {
      data: rows,
      count,
      error,
    } = await query
      .order("created_at", { ascending: false })
      .order("id")
      .range(data.page * 25, data.page * 25 + 24);
    if (error) throw new Error("Trace movements unavailable");
    return {
      total: count ?? 0,
      rows: (rows ?? []).map(
        (r) =>
          ({
            id: r.id,
            name: r.material_lots?.lot_code ?? "Lot",
            material: r.material_lots?.materials?.name ?? "Material",
            unit: r.material_lots?.materials?.unit ?? "",
            warehouse: r.stock_movements?.warehouses?.name ?? "Warehouse",
            quantity: String(r.quantity),
            status: r.stock_movements?.reason ?? "Movement",
            revision: 0,
            source: r.stock_movements?.source_id ?? "",
            date: r.created_at,
            notes: "",
          }) satisfies TraceRow,
      ),
    };
  });
export const listCountLots = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) =>
    z.object({ material_id: z.uuid(), q: z.string().max(100).default("") }).parse(v),
  )
  .handler(async ({ context, data }) => {
    const { data: allowed, error: denied } = await context.supabase.rpc("has_permission", {
      p_permission: "inventory.view",
    });
    if (denied || !allowed) throw new Error("Not authorized");
    const { data: rows, error } = await context.supabase
      .from("material_lots")
      .select("id,lot_code")
      .eq("material_id", data.material_id)
      .ilike("lot_code", `%${searchTerm(data.q)}%`)
      .order("lot_code")
      .order("id")
      .limit(50);
    if (error) throw new Error("Lot choices unavailable");
    return rows ?? [];
  });
