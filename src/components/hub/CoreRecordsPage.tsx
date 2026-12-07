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
import { recordInput, type RecordKind, type CoreRow } from "@/lib/core-records";
import { listCoreRecords, saveCoreRecord } from "@/lib/core-records.functions";
import { useDebounced } from "@/hooks/use-debounced";

const fields = {
  products: [["name", "Product name"], ["slug", "Product slug"], ["product_type", "Product type"], ["short_description", "Short description"], ["description", "Full description"]],
  suppliers: [["name", "Supplier name"], ["business_name", "Business name"], ["contact_person", "Contact person"], ["email", "Email"], ["phone", "Phone"], ["category", "Supplier category"], ["notes", "Internal notes"]],
  cms_entries: [["title", "Content title"], ["content_key", "Content key"], ["body", "Full content"]],
} as const;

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
  const view = can(staff, kind === "products" ? "catalog.view" : kind === "suppliers" ? "suppliers.view" : "content.manage");
  const create = can(staff, kind === "products" ? "catalog.create" : kind === "suppliers" ? "suppliers.create" : "content.manage");
  const edit = can(staff, kind === "products" ? "catalog.edit" : kind === "suppliers" ? "suppliers.edit" : "content.manage");
  const list = useQuery({ queryKey: ["core", kind, staff?.user_id, term, page], enabled: configured && view, queryFn: () => listFn({ data: { kind, q: term, page } }) });
  const save = useMutation({ mutationFn: saveFn, onSuccess: () => {
    setEditing(null); setError(null); toast.success(kind === "products" ? "Product draft saved" : kind === "suppliers" ? "Supplier saved" : "Content draft saved");
    void qc.invalidateQueries({ queryKey: ["core", kind] }); void qc.invalidateQueries({ queryKey: ["audit_logs"] });
  }, onError: (e) => setError(e.message) });
  function open(row: CoreRow | "new") {
    const initial = row === "new" ? Object.fromEntries(fields[kind].map(([key]) => [key, key === "product_type" ? "perfume" : ""])) : row.values;
    setValues(initial); setBaseline(JSON.stringify(initial)); setEditing(row); setError(null);
  }
  const title = kind === "products" ? "Products" : kind === "suppliers" ? "Suppliers" : "Website content";
  const Icon = kind === "products" ? Package : Users;
  return <>
    <PageHeader title={title} description={kind === "products" ? "Private catalogue drafts. Publishing and commercial approvals are not enabled." : kind === "suppliers" ? "Private supplier records. Quotations and purchasing are not enabled yet." : "Private content drafts with revision history. Storefront publication is not enabled."} actions={<Button disabled={!configured || !create || editing !== null} onClick={() => open("new")}>{kind === "products" ? "Add product draft" : kind === "suppliers" ? "Add supplier" : "Add content draft"}</Button>} />
    <UnsavedChangesDialog dirty={dirty} description="Your unsaved record changes will be lost. Saved records will not be affected." />
    {editing !== null && <form className="space-y-4 rounded-lg border bg-card p-4" onSubmit={(e) => {
      e.preventDefault();
      const record = { ...values, ...(editing === "new" ? {} : { id: editing.id, revision: editing.revision }) };
      const parsed = recordInput.safeParse({ kind, record });
      if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check your details"); return; }
      setError(null); save.mutate({ data: parsed.data });
    }}>
      <h2 className="font-semibold">{editing === "new" ? `New ${kind === "products" ? "product draft" : kind === "suppliers" ? "supplier" : "content draft"}` : "Edit record"}</h2>
      <div className="grid gap-4 sm:grid-cols-2">{fields[kind].map(([key, label]) => <div key={key} className={key === "description" || key === "notes" || key === "body" ? "space-y-1.5 sm:col-span-2" : "space-y-1.5"}>
        <Label htmlFor={`record-${key}`}>{label}</Label>
        {key === "description" || key === "notes" || key === "body" ? <Textarea id={`record-${key}`} value={values[key] ?? ""} disabled={save.isPending} onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))} /> : <Input id={`record-${key}`} value={values[key] ?? ""} disabled={save.isPending} onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))} />}
      </div>)}</div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <div className="flex flex-wrap gap-2"><Button disabled={save.isPending || !dirty}>{save.isPending ? "Saving…" : "Save record"}</Button><Button type="button" variant="outline" disabled={save.isPending} onClick={() => { if (!dirty || window.confirm("Discard unsaved record changes?")) setEditing(null); }}>Cancel</Button></div>
    </form>}
    <Input aria-label={`Search ${title.toLowerCase()}`} placeholder={`Search ${title.toLowerCase()}`} value={q} onChange={(e) => onSearch(e.target.value, 0)} />
    {!configured || !view ? <EmptyState icon={Icon} title="Authorized staff access required" /> : list.isPending ? <Skeleton className="h-40 w-full" /> : list.isError ? <EmptyState icon={Icon} title="Records could not be loaded" action={<Button variant="outline" onClick={() => void list.refetch()}>Try again</Button>} /> : <DataTable rows={list.data?.rows ?? []} rowKey={(row) => row.id} total={list.data?.total ?? 0} page={page} pageSize={25} onPageChange={(p) => onSearch(q, p)} columns={[
      { key: "name", label: "Name", render: (row) => row.name },
      { key: "status", label: "Status", render: (row) => row.status },
      { key: "revision", label: "Revision", render: (row) => row.revision },
      { key: "actions", label: "Actions", render: (row) => <Button variant="outline" size="sm" disabled={!edit || editing !== null || row.status === "archived"} onClick={() => open(row)}>Edit {row.name}</Button> },
    ]} />}
  </>;
}