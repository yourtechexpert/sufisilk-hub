import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Package, Users } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DataTable } from "./DataTable";
import { EmptyState, PageHeader } from "./States";
import { UnsavedChangesDialog } from "./UnsavedChangesDialog";
import { useAuth } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { recordInput, MATERIAL_CATEGORIES, MATERIAL_UNITS, type RecordKind, type CoreRow } from "@/lib/core-records";
import { listCoreRecords, saveCoreRecord } from "@/lib/core-records.functions";
import { registerFields, registerPermissions, registerTitles, moneyFormValues } from "@/lib/registers";
import { ReferenceSelect } from "./ReferenceSelect";
import { CmsLifecyclePanel } from "./CmsLifecyclePanel";
import { useDebounced } from "@/hooks/use-debounced";

const fields = {
  ...registerFields,
  products: [["name", "Product name"], ["slug", "Product slug"], ["product_type", "Product type"], ["short_description", "Short description"], ["description", "Full description"]],
  suppliers: [["name", "Supplier name"], ["business_name", "Business name"], ["contact_person", "Contact person"], ["email", "Email"], ["phone", "Phone"], ["category", "Supplier category"], ["notes", "Internal notes"]],
  cms_entries: [["title", "Content title"], ["content_key", "Content key"], ["body", "Full content"]],
  materials: [["name", "Material name"], ["internal_code", "Internal material code"], ["supplier_reference", "Supplier fragrance/reference"], ["perfume_product_id", "Corresponding SUFISILK product (optional)"], ["compatibility", "Bottle sizes, attachments and compatibility notes"], ["category", "Material category"], ["unit", "Stock unit"], ["reorder_level", "Reorder level (in stock unit)"], ["notes", "Internal notes"]],
} as const;
const perms = {
  ...registerPermissions,
  products: ["catalog.view", "catalog.create", "catalog.edit"],
  suppliers: ["suppliers.view", "suppliers.create", "suppliers.edit"],
  cms_entries: ["content.manage", "content.manage", "content.manage"],
  materials: ["inventory.view", "inventory.manage", "inventory.manage"],
} as const;
const choices: Record<string, readonly string[]> = { category: MATERIAL_CATEGORIES, unit: MATERIAL_UNITS };

export function CoreRecordsPage({ kind, q, page, onSearch }: { kind: RecordKind; q: string; page: number; onSearch: (q: string, page: number) => void }) {
  const { staff, configured } = useAuth();
  const qc = useQueryClient();
  const listFn = useServerFn(listCoreRecords);
  const saveFn = useServerFn(saveCoreRecord);
  const term = useDebounced(q.slice(0, 100));
  const [editing, setEditing] = useState<CoreRow | "new" | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [baseline, setBaseline] = useState("");
  const [error, setError] = useState<string | null>(null);
  const dirty = editing !== null && JSON.stringify(values) !== baseline;
  const view = can(staff, perms[kind][0]);
  const create = can(staff, perms[kind][1]);
  const edit = can(staff, perms[kind][2]);
  const list = useQuery({ queryKey: ["core", kind, staff?.user_id, term, page], enabled: configured && view, queryFn: () => listFn({ data: { kind, q: term, page } }) });
  const save = useMutation({ mutationFn: saveFn, onSuccess: () => {
    setEditing(null); setError(null); toast.success(kind in registerTitles ? "Record saved" : kind === "products" ? "Product draft saved" : kind === "suppliers" ? "Supplier saved" : kind === "materials" ? "Material saved" : "Content draft saved");
    void qc.invalidateQueries({ queryKey: ["core", kind] }); void qc.invalidateQueries({ queryKey: ["audit_logs"] });
  }, onError: (e) => setError(e.message) });
  function open(row: CoreRow | "new") {
    const initial = row === "new" ? Object.fromEntries(fields[kind].map(([key]) => [key, key === "category" && kind === "expenses" ? "other" : key.endsWith("_minor") ? "0.00" : key === "product_type" ? "perfume" : key === "category" && kind === "materials" ? "fragrance_oil" : key === "unit" ? "g" : ""])) : row.values;
    setValues(initial); setBaseline(JSON.stringify(initial)); setEditing(row); setError(null);
  }
  const title = kind in registerTitles ? registerTitles[kind as keyof typeof registerTitles] : kind === "products" ? "Products" : kind === "suppliers" ? "Suppliers" : kind === "materials" ? "Raw materials" : "Website content";
  const Icon = kind === "products" ? Package : Users;
  return <>
    <PageHeader title={title} description={kind in registerTitles ? kind === "supplier_quotations" ? "Private quotations in the material’s recorded stock unit. Keep supplier fragrance names separate from commercial names. Compare like-for-like units; secure supplier links are managed under Quotation requests." : "Private business register. Every save checks your permission and the latest revision." : kind === "products" ? "Private catalogue drafts. Variation approval and public catalogue publication are separate reviewed actions. Published records must be withdrawn before editing." : kind === "suppliers" ? "Private supplier records. Quotations and purchase orders are available separately." : kind === "materials" ? "Raw material and packaging register. Use Manufacturing’s material views for warehouse balances, supplier prices, lots and recipe links. Stock is changed only through approved inventory and purchasing operations." : "Private content drafts, review, scheduling and full version recovery. Production storefront integration remains disabled."} actions={<Button disabled={!configured || !create || editing !== null} onClick={() => open("new")}>{kind in registerTitles ? "Add record" : kind === "products" ? "Add product draft" : kind === "suppliers" ? "Add supplier" : kind === "materials" ? "Add material" : "Add content draft"}</Button>} />
    <UnsavedChangesDialog dirty={dirty} description="Your unsaved record changes will be lost. Saved records will not be affected." />
    {editing !== null && <form className="space-y-4 rounded-lg border bg-card p-4" onSubmit={(e) => {
      e.preventDefault();
      const record = { ...moneyFormValues(values), ...(editing === "new" ? {} : { id: editing.id, revision: editing.revision }) };
      const parsed = recordInput.safeParse({ kind, record });
      if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check your details"); return; }
      setError(null); save.mutate({ data: parsed.data });
    }}>
      <h2 className="font-semibold">{editing === "new" ? `New ${kind in registerTitles ? "record" : kind === "products" ? "product draft" : kind === "suppliers" ? "supplier" : kind === "materials" ? "material" : "content draft"}` : "Edit record"}</h2>
      <div className="grid gap-4 sm:grid-cols-2">{fields[kind].map(([key, label]) => <div key={key} className={key === "description" || key === "notes" || key === "body" ? "space-y-1.5 sm:col-span-2" : "space-y-1.5"}>
        <Label htmlFor={`record-${key}`}>{label}</Label>
        {key === "perfume_product_id" ? <ReferenceSelect id={`record-${key}`} kind="products" value={values[key] ?? ""} disabled={save.isPending} onChange={value => setValues(v => ({...v, [key]:value}))} /> : key === "supplier_id" || key === "material_id" ? <ReferenceSelect id={`record-${key}`} kind={key === "supplier_id" ? "suppliers" : "materials"} value={values[key] ?? ""} disabled={save.isPending} onChange={value => setValues(v => ({...v, [key]:value}))} /> : key === "description" || key === "notes" || key === "body" ? <Textarea id={`record-${key}`} value={values[key] ?? ""} disabled={save.isPending} onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))} /> : ((kind === "materials" && choices[key]) || (kind === "expenses" && key === "category")) ? <select id={`record-${key}`} className="h-9 w-full rounded-md border bg-background px-3 text-sm" value={values[key] ?? ""} disabled={save.isPending} onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}>{(kind === "expenses" ? ["shipping","marketplace","manufacturing","utilities","other"] : choices[key])?.map((c) => <option key={c} value={c}>{c.replace(/_/g, " ")}</option>)}</select> : <Input type={key === "expense_date" || key === "valid_until" ? "date" : "text"} id={`record-${key}`} value={values[key] ?? ""} disabled={save.isPending} onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))} />}
      </div>)}</div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <div className="flex flex-wrap gap-2"><Button disabled={save.isPending || !dirty}>{save.isPending ? "Saving…" : "Save record"}</Button><Button type="button" variant="outline" disabled={save.isPending} onClick={() => { if (!dirty || window.confirm("Discard unsaved record changes?")) setEditing(null); }}>Cancel</Button></div>
    </form>}
    <Input aria-label={`Search ${title.toLowerCase()}`} placeholder={`Search ${title.toLowerCase()}`} value={q} onChange={(e) => onSearch(e.target.value, 0)} />
    {!configured || !view ? <EmptyState icon={Icon} title="Authorized staff access required" /> : list.isPending ? <Skeleton className="h-40 w-full" /> : list.isError ? <EmptyState icon={Icon} title="Records could not be loaded" action={<Button variant="outline" onClick={() => void list.refetch()}>Try again</Button>} /> : <DataTable rows={list.data?.rows ?? []} rowKey={(row) => row.id} total={list.data?.total ?? 0} page={page} pageSize={25} onPageChange={(p) => onSearch(q, p)} columns={[
      { key: "name", label: "Name", render: (row) => row.name },
      ...(kind === "expenses" ? [{key:"amount",label:"Amount (INR)",render:(row:CoreRow)=>`₹${row.values["amount_minor"]??""}`},{key:"date",label:"Expense date",render:(row:CoreRow)=>row.values["expense_date"]??""}] : kind === "warehouses" ? [{key:"code",label:"Code",render:(row:CoreRow)=>row.values["code"]??""}] : kind === "customers" ? [{key:"contact",label:"Contact",render:(row:CoreRow)=>`${row.values["email"]??""} ${row.values["phone"]??""}`}] : kind === "supplier_quotations" ? [{key:"price",label:"Price per stock unit (INR)",render:(row:CoreRow)=>`₹${row.values["unit_price_minor"]??""}`},{key:"original",label:"Original supplier name",render:(row:CoreRow)=>row.values["supplier_fragrance_name"]??""}] : []),
      { key: "status", label: "Status", render: (row) => row.status },
      { key: "revision", label: "Revision", render: (row) => row.revision },
      { key: "actions", label: "Actions", render: (row) => <Button variant="outline" size="sm" disabled={!edit || editing !== null || row.status === "archived" || (kind === "cms_entries" && row.status !== "draft")} onClick={() => open(row)}>Edit {row.name}</Button> },
    ]} />}
    {kind === "cms_entries" && view && <CmsLifecyclePanel rows={list.data?.rows ?? []} />}
  </>;
}