import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  catalogueDetails,
  catalogueDetailsSave,
  catalogueBulk,
  catalogueBatch,
  catalogueLifecycle,
  cataloguePage,
  type CatalogueRow,
} from "./catalogue-tools";
import { searchTerm } from "./query-filters";
import { z } from "zod";
export const listCatalogueTools = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => cataloguePage.parse(v))
  .handler(async ({ context, data }) => {
    const { data: allowed, error: denied } = await context.supabase.rpc("has_permission", {
      p_permission: "catalog.view",
    });
    if (denied || !allowed) throw new Error("Not authorized");
    let query = context.supabase
      .from("products")
      .select("id,revision,name,slug,product_type,description,short_description,status,content", {
        count: "exact",
      });
    const term = searchTerm(data.q);
    if (term) query = query.ilike("name", `%${term}%`);
    const {
      data: rows,
      count,
      error,
    } = await query
      .order("name")
      .order("id")
      .range(data.page * 25, data.page * 25 + 24);
    if (error) throw new Error("Catalogue unavailable");
    return {
      rows: (rows ?? []).map((r) => {
        const content =
          r.content && typeof r.content === "object" && !Array.isArray(r.content) ? r.content : {};
        return {
          id: r.id,
          revision: r.revision,
          name: r.name,
          slug: r.slug,
          product_type: r.product_type,
          description: r.description,
          short_description: r.short_description,
          status: r.status,
          details: catalogueDetails.parse(content["hub_catalogue"] ?? {}),
        } satisfies CatalogueRow;
      }),
      total: count ?? 0,
    };
  });
export const saveCatalogueDetails = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => catalogueDetailsSave.parse(v))
  .handler(async ({ context, data }) => {
    const { data: id, error } = await context.supabase.rpc("save_catalogue_details", { p: data });
    if (error)
      throw new Error(
        "Only current drafts can be enriched. Check access, HSN, images and latest revision.",
      );
    return { id };
  });
export const bulkCatalogueDetails = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => catalogueBulk.parse(v))
  .handler(async ({ context, data }) => {
    const { data: ids, error } = await context.supabase.rpc("catalogue_bulk_details", { p: data });
    if (error)
      throw new Error(
        "Bulk edit refused; no products changed. Check current draft revisions and access.",
      );
    return { ids };
  });
export const importCatalogueBatch = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => catalogueBatch.parse(v))
  .handler(async ({ context, data }) => {
    const { data: ids, error } = await context.supabase.rpc("catalogue_batch", { p: data });
    if (error)
      throw new Error(
        "Import batch refused; no products changed. Check access, identifiers, product types and draft revisions.",
      );
    return { ids };
  });
export const catalogueLifecycleAction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => catalogueLifecycle.parse(v))
  .handler(async ({ context, data }) => {
    const { data: id, error } = await context.supabase.rpc("catalogue_lifecycle", { p: data });
    if (error)
      throw new Error("Catalogue action refused. Check access, current revision and draft status.");
    return { id };
  });
export const auditCatalogueExport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => z.object({ ids: z.array(z.uuid()).min(1).max(50) }).parse(v))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.rpc("catalogue_export_audit", { p_ids: data.ids });
    if (error) throw new Error("Export not authorized");
    return { prepared: true };
  });
