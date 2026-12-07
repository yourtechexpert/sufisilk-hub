import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { reconcileAction, reconcileList } from "./purchase-reconciliation";
import { searchTerm } from "./query-filters";
export const reconcilePurchase = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => reconcileAction.parse(v))
  .handler(async ({ context, data }) => {
    const { data: id, error } = await context.supabase.rpc("purchase_reconcile", { p: data });
    if (error)
      throw new Error(
        "Reconciliation refused. Check access, receipt stock, outstanding amount, document reference and latest revision.",
      );
    return { id };
  });
export const listReconciliation = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => reconcileList.parse(v))
  .handler(async ({ context, data }) => {
    const { data: allowed, error: denied } = await context.supabase.rpc("has_permission", {
      p_permission: data.kind === "returns" ? "suppliers.view" : "finance.view",
    });
    if (denied || !allowed) throw new Error("Not authorized");
    const term = searchTerm(data.q);
    if (data.kind === "invoices") {
      let query = context.supabase
        .from("supplier_invoices")
        .select("*,suppliers(name)", { count: "exact" });
      if (term) query = query.ilike("invoice_number", `%${term}%`);
      const {
        data: rows,
        count,
        error,
      } = await query
        .order("created_at", { ascending: false })
        .order("id")
        .range(data.page * 25, data.page * 25 + 24);
      if (error) throw new Error("Invoices unavailable");
      return {
        total: count ?? 0,
        rows: (rows ?? []).map((r) => ({
          id: r.id,
          name: r.invoice_number,
          date: r.invoice_date,
          supplier: r.suppliers?.name ?? "Supplier",
          total: r.total_minor,
          credit: r.credit_minor,
          paid: r.paid_minor,
          revision: r.revision,
          quantity: "",
          material: "",
          reference: r.due_date,
          purchase_order_id: r.purchase_order_id,
        })),
      };
    }
    if (data.kind === "payments") {
      let query = context.supabase
        .from("supplier_payments")
        .select("*,suppliers(name),supplier_invoices(invoice_number)", { count: "exact" });
      if (term) query = query.ilike("reference", `%${term}%`);
      const {
        data: rows,
        count,
        error,
      } = await query
        .order("created_at", { ascending: false })
        .order("id")
        .range(data.page * 25, data.page * 25 + 24);
      if (error) throw new Error("Payment records unavailable");
      return {
        total: count ?? 0,
        rows: (rows ?? []).map((r) => ({
          id: r.id,
          name: r.supplier_invoices?.invoice_number ?? "Invoice",
          date: r.created_at,
          supplier: r.suppliers?.name ?? "Supplier",
          total: r.amount_minor,
          credit: 0,
          paid: 0,
          revision: 0,
          quantity: "",
          material: r.kind,
          reference: r.reference,
          purchase_order_id: "",
        })),
      };
    }
    let query = context.supabase
      .from("purchase_returns")
      .select("*,materials(name,unit)", { count: "exact" });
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
      rows: (rows ?? []).map((r) => ({
        id: r.id,
        name: r.materials?.name ?? "Material",
        date: r.created_at,
        supplier: "",
        total: 0,
        credit: 0,
        paid: 0,
        revision: 0,
        quantity: `${r.quantity} ${r.materials?.unit ?? ""}`,
        material: r.material_id,
        reference: r.reason,
        purchase_order_id: r.purchase_order_id,
      })),
    };
  });
