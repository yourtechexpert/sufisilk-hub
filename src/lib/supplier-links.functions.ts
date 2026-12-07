import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { requestAction, purchasingList, requestRow } from "./supplier-links";
import { z } from "zod";
import { searchTerm } from "./query-filters";
export const listQuotationRequests = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => purchasingList.parse(v))
  .handler(async ({ context, data }) => {
    const { data: allowed, error: denied } = await context.supabase.rpc("has_permission", {
      p_permission: "suppliers.view",
    });
    if (denied || !allowed) throw new Error("Not authorized");
    let query = context.supabase
      .from("quotation_requests")
      .select(
        "id,supplier_id,title,items,expires_at,status,revision,suppliers(name),quotation_responses(lines,remarks,review_notes)",
        { count: "exact" },
      );
    const term = searchTerm(data.q);
    if (term) query = query.ilike("title", `%${term}%`);
    const {
      data: rows,
      count,
      error,
    } = await query
      .order("created_at", { ascending: false })
      .order("id")
      .range(data.page * 25, data.page * 25 + 24);
    if (error) throw new Error("Requests could not be loaded");
    return { rows: z.array(requestRow).parse(rows), total: count ?? 0 };
  });
export const quotationRequestAction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => requestAction.parse(v))
  .handler(async ({ context, data }) => {
    let token: string | null = null;
    let p: Record<string, unknown> = data;
    if (data.action === "create") {
      const bytes = crypto.getRandomValues(new Uint8Array(32));
      token = btoa(String.fromCharCode(...bytes))
        .replaceAll("+", "-")
        .replaceAll("/", "_")
        .replaceAll("=", "");
      const hash = Array.from(
        new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token))),
        (b) => b.toString(16).padStart(2, "0"),
      ).join("");
      p = { ...data, token_hash: hash };
    }
    const { data: id, error } = await context.supabase.rpc("quotation_request_action", {
      p: p as import("@/integrations/supabase/types").Json,
    });
    if (error)
      throw new Error("Request refused. Check access, latest revision and response validity.");
    return { id, token };
  });
export const listQuotationHistory = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => purchasingList.parse(v))
  .handler(async ({ context, data }) => {
    const { data: allowed, error: denied } = await context.supabase.rpc("has_permission", {
      p_permission: "suppliers.view",
    });
    if (denied || !allowed) throw new Error("Not authorized");
    let query = context.supabase
      .from("quotation_revisions")
      .select(
        "id,revision,snapshot,created_at,supplier_quotations!inner(name,suppliers(name),materials(name,unit))",
        { count: "exact" },
      );
    const term = searchTerm(data.q);
    if (term) query = query.ilike("supplier_quotations.name", `%${term}%`);
    const {
      data: rows,
      count,
      error,
    } = await query
      .order("created_at", { ascending: false })
      .order("id")
      .range(data.page * 25, data.page * 25 + 24);
    if (error) throw new Error("Price history unavailable");
    return {
      total: count ?? 0,
      rows: (rows ?? []).map((r) => {
        const snapshot = z
          .object({
            unit_price_minor: z.number().int(),
            minimum_quantity: z.number(),
            valid_until: z.string(),
            supplier_fragrance_name: z.string(),
            active: z.boolean(),
            notes: z.string(),
          })
          .parse(r.snapshot);
        return {
          id: r.id,
          revision: r.revision,
          date: r.created_at,
          name: r.supplier_quotations?.name ?? "Quotation",
          supplier: r.supplier_quotations?.suppliers?.name ?? "Supplier",
          material: r.supplier_quotations?.materials?.name ?? "Material",
          unit: r.supplier_quotations?.materials?.unit ?? "",
          ...snapshot,
        };
      }),
    };
  });
