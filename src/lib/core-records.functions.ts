import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { listInput, productDraftSchema, supplierSchema, cmsDraftSchema, materialSchema, recordInput, type CoreRow } from "./core-records";
import { registerSchemas, registerPermissions } from "./registers";
import { minorToInrText } from "./money";
import { searchTerm } from "./query-filters";

export const listCoreRecords = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => listInput.parse(input))
  .handler(async ({ context, data }) => {
    const { data: allowed, error: denied } = await context.supabase.rpc("has_permission", { p_permission: data.kind in registerPermissions ? registerPermissions[data.kind as keyof typeof registerPermissions][0] : data.kind === "products" ? "catalog.view" : data.kind === "suppliers" ? "suppliers.view" : data.kind === "materials" ? "inventory.view" : "content.manage" });
    if (denied || !allowed) throw new Error("Not authorized");
    let query = context.supabase.from(data.kind).select("*", { count: "exact" });
    const term = searchTerm(data.q);
    const nameColumn = data.kind === "cms_entries" ? "title" : "name";
    if (term) query = query.ilike(nameColumn, `%${term}%`);
    const { data: rows, count, error } = await query.order(nameColumn).order("id").range(data.page * 25, data.page * 25 + 24);
    if (error) throw new Error("Records could not be loaded");
    const mapped: CoreRow[] = (rows ?? []).map((row) => {
      const parsed = data.kind === "products" ? productDraftSchema.parse(row) : data.kind === "suppliers" ? supplierSchema.parse(row) : data.kind === "materials" ? materialSchema.parse(row) : data.kind === "cms_entries" ? cmsDraftSchema.parse(row) : data.kind === "customers" ? { ...registerSchemas.customers.omit({gstin:true}).parse(row), gstin: "gstin" in row ? String(row.gstin) : "" } : registerSchemas[data.kind].parse({ ...row, ...("minimum_quantity" in row ? { minimum_quantity: String(row.minimum_quantity) } : {}) });
      const values: Record<string, string> = {};
      for (const [key, value] of Object.entries(parsed)) if (typeof value === "string" && key !== "id") values[key] = value; else if (typeof value === "number" && key.endsWith("_minor")) values[key] = minorToInrText(value);
      if (data.kind === "cms_entries" && "content_type" in row) { values["content_type"] = row.content_type; values["visible"] = String(row.visible); values["sort_order"] = String(row.sort_order); }
      return { id: row.id, name: "title" in row ? row.title : row.name, revision: row.revision, status: "status" in row ? row.status : row.active ? "Active" : "Inactive", values };
    });
    return { rows: mapped, total: count ?? 0 };
  });

export const saveCoreRecord = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => recordInput.parse(input))
  .handler(async ({ context, data }) => {
    const { data: id, error } = data.kind === "products"
      ? await context.supabase.rpc("save_product_draft", { p: data.record })
      : data.kind === "suppliers" ? await context.supabase.rpc("save_supplier", { p: data.record }) : data.kind === "materials" ? await context.supabase.rpc("save_material", { p: data.record }) : data.kind === "cms_entries" ? await context.supabase.rpc("save_cms_draft", { p: data.record }) : await context.supabase.rpc("save_register", { k: data.kind, p: data.record });
    if (error) throw new Error("The record could not be saved. Check your access, unique identifiers and latest revision.");
    return { id };
  });