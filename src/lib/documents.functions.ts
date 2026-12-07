import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { documentAction, documentList, invoiceSnapshot } from "./documents";
import { searchTerm } from "./query-filters";
import { z } from "zod";
export const saveDocumentAction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => documentAction.parse(v))
  .handler(async ({ context, data }) => {
    const { data: id, error } = await context.supabase.rpc("document_action", { p: data });
    if (error)
      throw new Error(
        "Document refused. Check real legal settings, recipient state/address, product HSN/GST, order status, credit balance and current revision.",
      );
    return { id };
  });
export const getDocumentSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("document_settings")
      .select("id,legal_name,address,gstin,state_code,invoice_prefix,credit_prefix,signature_name,revision,trade_name,signatory_designation")
      .eq("id", 1)
      .single();
    if (error) throw new Error("Document settings unavailable");
    return data;
  });
export const listDocuments = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => documentList.parse(v))
  .handler(async ({ context, data }) => {
    const { data: allowed, error: denied } = await context.supabase.rpc("has_permission", {
      p_permission: data.kind === "credits" ? "finance.view" : "orders.view",
    });
    if (denied || !allowed) throw new Error("Not authorized");
    const term = searchTerm(data.q);
    if (data.kind === "invoices") {
      let query = context.supabase
        .from("sales_invoices")
        .select("*,orders(status,courier,awb,tracking_url)", { count: "exact" });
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
          total: r.total_minor,
          credited: r.credited_minor,
          revision: r.revision,
          reason: "",
          snapshot: invoiceSnapshot.parse(r.snapshot),
          original_invoice: "",
          order_status: r.orders?.status ?? "",
          courier: r.orders?.courier ?? "",
          awb: r.orders?.awb ?? "",
        })),
      };
    }
    let query = context.supabase.from("sales_credit_notes").select("*", { count: "exact" });
    if (term) query = query.ilike("credit_number", `%${term}%`);
    const {
      data: rows,
      count,
      error,
    } = await query
      .order("created_at", { ascending: false })
      .order("id")
      .range(data.page * 25, data.page * 25 + 24);
    if (error) throw new Error("Credit notes unavailable");
    return {
      total: count ?? 0,
      rows: (rows ?? []).map((r) => {
        const value = z
          .object({ invoice: invoiceSnapshot, invoice_number: z.string() })
          .parse(r.snapshot);
        return {
          id: r.id,
          name: r.credit_number,
          date: r.issue_date,
          total: r.amount_minor,
          credited: 0,
          revision: 0,
          reason: r.reason,
          snapshot: value.invoice,
          original_invoice: value.invoice_number,
          order_status: "",
          courier: "",
          awb: "",
        };
      }),
    };
  });
