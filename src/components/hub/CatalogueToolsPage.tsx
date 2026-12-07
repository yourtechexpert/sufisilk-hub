import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Package } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { useDebounced } from "@/hooks/use-debounced";
import {
  listCatalogueTools,
  saveCatalogueDetails,
  bulkCatalogueDetails,
  importCatalogueBatch,
  catalogueLifecycleAction,
  auditCatalogueExport,
} from "@/lib/catalogue-tools.functions";
import {
  catalogueDetails,
  catalogueDetailsSave,
  catalogueBulk,
  catalogueBatch,
  CATALOGUE_COLUMNS,
  type CatalogueRow,
} from "@/lib/catalogue-tools";
import {
  parseCsv,
  validateCataloguePreview,
  createCsv,
  downloadText,
  CSV_MAX_BYTES,
  type ImportPreview,
} from "@/lib/import-export";
import { parseCatalogueExcel } from "@/lib/excel-preview";
import { inrToMinorUnits, minorToInrText } from "@/lib/money";
import { PageHeader, EmptyState } from "./States";
import { DataTable } from "./DataTable";
import { UnsavedChangesDialog } from "./UnsavedChangesDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
const taxonomy = [
  "categories",
  "collections",
  "fragrance_families",
  "fragrance_notes",
  "attributes",
] as const;
const detailsFields = [
  ...taxonomy,
  "images",
  "gender",
  "ingredients",
  "hsn",
  "gst_bps",
  "seo_title",
  "seo_description",
] as const;
function formValues(row: CatalogueRow) {
  const values: Record<string, string> = {};
  for (const key of detailsFields) {
    const value = row.details[key];
    values[key] = Array.isArray(value)
      ? value.join("\n")
      : key === "gst_bps" && typeof value === "number"
        ? minorToInrText(value)
        : typeof value === "string"
          ? value
          : "";
  }
  return values;
}
export function CatalogueToolsPage({
  q,
  page,
  onSearch,
}: {
  q: string;
  page: number;
  onSearch: (q: string, page: number) => void;
}) {
  const { staff, configured } = useAuth();
  const qc = useQueryClient();
  const get = useServerFn(listCatalogueTools);
  const save = useServerFn(saveCatalogueDetails);
  const bulkFn = useServerFn(bulkCatalogueDetails);
  const importFn = useServerFn(importCatalogueBatch);
  const lifecycleFn = useServerFn(catalogueLifecycleAction);
  const audit = useServerFn(auditCatalogueExport);
  const term = useDebounced(q.slice(0, 100));
  const [selection, setSelection] = useState<string[]>([]);
  const [editing, setEditing] = useState<CatalogueRow | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [bulk, setBulk] = useState(false);
  const [bulkField, setBulkField] = useState<(typeof taxonomy)[number]>("categories");
  const [bulkText, setBulkText] = useState("");
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [previewSelected, setPreviewSelected] = useState<string[]>([]);
  const [retryKey, setRetryKey] = useState("");
  const [exportCsv, setExportCsv] = useState("");
  const [error, setError] = useState("");
  const view = can(staff, "catalog.view"),
    edit = can(staff, "catalog.edit"),
    allowImport = can(staff, "catalog.import"),
    allowExport = can(staff, "catalog.export");
  const list = useQuery({
    queryKey: ["catalogue-tools", staff?.user_id, term, page],
    enabled: configured && view,
    queryFn: () => get({ data: { q: term, page } }),
  });
  function refresh() {
    setEditing(null);
    setBulk(false);
    setSelection([]);
    setError("");
    toast.success("Catalogue action saved");
    for (const key of [
      "catalogue-tools",
      "core",
      "workflows",
      "references",
      "audit_logs",
      "business-summary",
    ])
      void qc.invalidateQueries({ queryKey: [key] });
  }
  const detailsMutation = useMutation({
    mutationFn: save,
    onSuccess: refresh,
    onError: (e) => setError(e.message),
  });
  const bulkMutation = useMutation({
    mutationFn: bulkFn,
    onSuccess: refresh,
    onError: (e) => setError(e.message),
  });
  const importMutation = useMutation({
    mutationFn: importFn,
    onSuccess: () => {
      setPreview(null);
      setPreviewSelected([]);
      refresh();
    },
    onError: (e) => setError(e.message),
  });
  const lifecycle = useMutation({
    mutationFn: lifecycleFn,
    onSuccess: refresh,
    onError: (e) => setError(e.message),
  });
  const exportMutation = useMutation({
    mutationFn: async (rows: CatalogueRow[]) => {
      await audit({ data: { ids: rows.map((r) => r.id) } });
      return createCsv(
        [...CATALOGUE_COLUMNS],
        rows.map((r) => CATALOGUE_COLUMNS.map((c) => String(r[c] ?? ""))),
      );
    },
    onSuccess: setExportCsv,
    onError: (e) => setError(e.message),
  });
  const pending =
    detailsMutation.isPending ||
    bulkMutation.isPending ||
    importMutation.isPending ||
    lifecycle.isPending;
  const dirty = !!editing || bulk || !!preview;
  async function readFile(file: File | undefined) {
    if (!file) return;
    try {
      if (!/\.(csv|xlsx)$/i.test(file.name) || file.size === 0 || file.size > CSV_MAX_BYTES)
        throw new Error("Choose a nonempty CSV or XLSX file up to 5 MB");
      const next = file.name.toLowerCase().endsWith(".xlsx")
        ? await parseCatalogueExcel(file)
        : parseCsv(await file.text());
      if (next.rows.length > 50)
        throw new Error("Use batches of at most 50 rows. Split this file before import.");
      setPreview(next);
      setPreviewSelected(next.rows.map((_, i) => String(i)));
      setRetryKey(crypto.randomUUID());
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "CSV could not be read");
    }
  }
  const checked = preview ? validateCataloguePreview(preview, previewSelected.map(Number)) : null;
  function saveDetails() {
    if (!editing) return;
    try {
      const d: Record<string, unknown> = {};
      for (const key of detailsFields) {
        const text = values[key] ?? "";
        if (key === "gst_bps") {
          if (text) d[key] = inrToMinorUnits(text);
        } else
          d[key] = [...taxonomy, "images"].includes(key as (typeof taxonomy)[number])
            ? text.split("\n").filter((s) => s.length > 0)
            : text;
      }
      detailsMutation.mutate({
        data: catalogueDetailsSave.parse({
          id: editing.id,
          revision: editing.revision,
          details: d,
        }),
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Check details");
    }
  }
  function saveBulk() {
    try {
      const rows = (list.data?.rows ?? []).filter((r) => selection.includes(r.id));
      bulkMutation.mutate({
        data: catalogueBulk.parse({
          operation_key: retryKey,
          records: rows.map((r) => ({
            id: r.id,
            revision: r.revision,
            details: {
              ...r.details,
              [bulkField]: bulkText.split("\n").filter((s) => s.length > 0),
            },
          })),
        }),
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Check bulk edit");
    }
  }
  return (
    <>
      <PageHeader
        title="Catalogue enrichment and bulk tools"
        description="Edit draft taxonomy, ingredients, HSN/GST metadata, permanent images and SEO without replacing preserved source content. CSV edits/imports are atomic batches of up to 50 rows. No source prices, stock or publication are approved by these tools."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              disabled={
                !allowExport || !list.data?.rows.length || dirty || exportMutation.isPending
              }
              onClick={() =>
                exportMutation.mutate(
                  (list.data?.rows ?? []).filter(
                    (r) => !selection.length || selection.includes(r.id),
                  ),
                )
              }
            >
              Prepare page CSV export
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                downloadText("catalogue-template.csv", createCsv([...CATALOGUE_COLUMNS], []))
              }
            >
              Download empty CSV template
            </Button>
          </div>
        }
      />
      <UnsavedChangesDialog
        dirty={dirty}
        description="Unsaved catalogue edits or the local CSV preview will be lost."
      />
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      {exportCsv && (
        <div className="flex gap-2">
          <Button onClick={() => downloadText("catalogue-drafts.csv", exportCsv)}>
            Download prepared catalogue CSV
          </Button>
          <Button variant="outline" onClick={() => setExportCsv("")}>
            Clear prepared export
          </Button>
        </div>
      )}
      {allowImport && (
        <section className="space-y-2 rounded-lg border bg-card p-4">
          <Label htmlFor="catalogue-csv">CSV / Excel draft import — validate before saving</Label>
          <Input
            id="catalogue-csv"
            type="file"
            accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            disabled={dirty || pending}
            onChange={(e) => {
              void readFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <p className="text-sm text-muted-foreground">
            Required columns: name, slug, product_type, short_description, description. To edit
            existing drafts include id and revision. No variations, pricing, stock or approval are
            imported here. Excel imports read the first worksheet; use text cells for catalogue
            fields and numbers only for revisions. Legacy .xls files are not accepted.
          </p>
        </section>
      )}
      {preview && checked && (
        <section className="space-y-3 rounded-lg border bg-card p-4">
          <h2 className="font-semibold">Local file preview — nothing saved</h2>
          {checked.issues.length > 0 && (
            <div role="alert">
              {checked.issues.map((issue, i) => (
                <p key={i}>
                  Row {issue.row} · {issue.field}: {issue.message}
                </p>
              ))}
            </div>
          )}
          <DataTable
            rows={preview.rows.map((r, i) => ({ index: i, values: r }))}
            total={preview.rows.length}
            rowKey={(r) => String(r.index)}
            page={0}
            pageSize={50}
            onPageChange={() => {}}
            selection={{ keys: previewSelected, onChange: setPreviewSelected, actions: null }}
            columns={[
              { key: "row", label: "Original CSV row", render: (r) => r.index + 2 },
              { key: "name", label: "Name", render: (r) => r.values["name"] },
              { key: "slug", label: "Slug", render: (r) => r.values["slug"] },
              { key: "type", label: "Type", render: (r) => r.values["product_type"] },
              {
                key: "description",
                label: "Full description",
                render: (r) => (
                  <p className="max-w-lg whitespace-pre-wrap">{r.values["description"]}</p>
                ),
              },
            ]}
          />
          <Button
            disabled={pending || checked.issues.length > 0 || checked.records.length === 0}
            onClick={() => {
              try {
                const data = catalogueBatch.parse({
                  operation_key: retryKey,
                  records: checked.records.map((r) => r.record),
                });
                if (
                  window.confirm(
                    `Save ${checked.records.length} draft rows? No prices or publication will be approved.`,
                  )
                )
                  importMutation.mutate({ data });
              } catch (e) {
                setError(e instanceof Error ? e.message : "Check import");
              }
            }}
          >
            Save selected draft rows
          </Button>
          <Button
            variant="outline"
            disabled={pending}
            onClick={() => {
              if (window.confirm("Clear this unsaved CSV preview?")) {
                setPreview(null);
                setPreviewSelected([]);
              }
            }}
          >
            Clear CSV preview
          </Button>
        </section>
      )}
      {editing && (
        <form
          className="space-y-3 rounded-lg border bg-card p-4"
          onSubmit={(e) => {
            e.preventDefault();
            saveDetails();
          }}
        >
          <h2 className="font-semibold">Enrich {editing.name}</h2>
          <fieldset disabled={pending} className="grid gap-4 sm:grid-cols-2">
            {detailsFields.map((key) => (
              <div key={key} className={key === "ingredients" ? "sm:col-span-2" : ""}>
                <Label htmlFor={`details-${key}`}>
                  {key.replaceAll("_", " ")}
                  {key === "gst_bps"
                    ? " (%; blank means unspecified)"
                    : [...taxonomy, "images"].includes(key as (typeof taxonomy)[number])
                      ? " (one value per line)"
                      : ""}
                </Label>
                <Textarea
                  id={`details-${key}`}
                  value={values[key] ?? ""}
                  onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
                />
              </div>
            ))}
            <Button>Save catalogue details</Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                if (window.confirm("Discard catalogue detail edits?")) setEditing(null);
              }}
            >
              Cancel detail edits
            </Button>
          </fieldset>
        </form>
      )}
      {bulk && (
        <form
          className="space-y-3 rounded-lg border bg-card p-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (window.confirm(`Replace ${bulkField} for ${selection.length} selected drafts?`))
              saveBulk();
          }}
        >
          <h2 className="font-semibold">Replace one taxonomy field for selected drafts</h2>
          <Label htmlFor="bulk-taxonomy-field">Field to replace</Label>
          <select
            id="bulk-taxonomy-field"
            className="h-9 w-full rounded-md border bg-background px-3"
            value={bulkField}
            onChange={(e) => setBulkField(e.target.value as (typeof taxonomy)[number])}
          >
            {taxonomy.map((t) => (
              <option key={t} value={t}>
                {t.replaceAll("_", " ")}
              </option>
            ))}
          </select>
          <Label htmlFor="bulk-taxonomy-values">
            Replacement values (one per line; empty explicitly clears the field)
          </Label>
          <Textarea
            id="bulk-taxonomy-values"
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
          />
          <Button disabled={pending}>Apply selected taxonomy change</Button>
          <Button type="button" variant="outline" onClick={() => setBulk(false)}>
            Cancel bulk change
          </Button>
        </form>
      )}
      <Input
        aria-label="Search catalogue tools"
        value={q}
        disabled={dirty}
        onChange={(e) => {
          setSelection([]);
          setExportCsv("");
          onSearch(e.target.value, 0);
        }}
      />
      {!configured || !view ? (
        <EmptyState icon={Package} title="Authorized staff access required" />
      ) : list.isPending ? (
        <Skeleton className="h-40" />
      ) : list.isError ? (
        <p role="alert">
          Catalogue could not be loaded.{" "}
          <Button onClick={() => void list.refetch()}>Try again</Button>
        </p>
      ) : (
        <DataTable
          rows={list.data.rows}
          total={list.data.total}
          rowKey={(r) => r.id}
          page={page}
          pageSize={25}
          onPageChange={(p) => {
            if (!dirty) {
              setSelection([]);
              setExportCsv("");
              onSearch(q, p);
            }
          }}
          selection={{
            keys: selection,
            onChange: (keys) => {
              if (!dirty) setSelection(keys);
            },
            actions: (
              <Button
                variant="outline"
                disabled={!edit || dirty || pending}
                onClick={() => {
                  setBulk(true);
                  setBulkText("");
                  setRetryKey(crypto.randomUUID());
                }}
              >
                Bulk taxonomy edit
              </Button>
            ),
          }}
          columns={[
            { key: "name", label: "Product", render: (r) => r.name },
            { key: "type", label: "Type", render: (r) => r.product_type },
            { key: "status", label: "Status", render: (r) => r.status },
            {
              key: "taxonomy",
              label: "Categories / collections",
              render: (r) => [...r.details.categories, ...r.details.collections].join(" · "),
            },
            {
              key: "actions",
              label: "Actions",
              render: (r) => (
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={!edit || r.status !== "draft" || dirty || pending}
                    onClick={() => {
                      setEditing(r);
                      setValues(formValues(r));
                      setError("");
                    }}
                  >
                    Enrich {r.name}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={!can(staff, "catalog.create") || dirty || pending}
                    onClick={() => {
                      const name = window.prompt(
                        "Name for the new draft (no prices or stock copied)",
                      );
                      if (name === null) return;
                      const slug = window.prompt("Unique slug for the new draft");
                      if (slug === null) return;
                      lifecycle.mutate({
                        data: { action: "duplicate", id: r.id, revision: r.revision, name, slug },
                      });
                    }}
                  >
                    Duplicate {r.name}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={
                      !can(staff, "catalog.archive") || r.status !== "draft" || dirty || pending
                    }
                    onClick={() => {
                      if (
                        window.confirm(
                          `Archive ${r.name} and disable its variations? Existing orders are retained.`,
                        )
                      )
                        lifecycle.mutate({
                          data: { action: "archive", id: r.id, revision: r.revision },
                        });
                    }}
                  >
                    Archive {r.name}
                  </Button>
                </div>
              ),
            },
          ]}
        />
      )}
    </>
  );
}
