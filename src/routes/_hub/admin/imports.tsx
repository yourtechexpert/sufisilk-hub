import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Download, FileCheck2, Upload } from "lucide-react";
import { PageHeader } from "@/components/hub/States";
import { AccessGate } from "@/components/hub/AccessGate";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DataTable } from "@/components/hub/DataTable";
import { UnsavedChangesDialog } from "@/components/hub/UnsavedChangesDialog";
import {
  parseCsv,
  validateStaffPreview,
  createCsv,
  downloadText,
  CSV_MAX_BYTES,
  type ImportPreview,
  type ImportIssue,
} from "@/lib/import-export";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/_hub/admin/imports")({
  head: () =>
    pageHead(
      "Import validation",
      "Private SUFISILK CSV mapping and dry-run validation without record changes.",
    ),
  component: Imports,
});
function Imports() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [mapping, setMapping] = useState({ full_name: "", email: "" });
  const [issues, setIssues] = useState<ImportIssue[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filename, setFilename] = useState("");
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [validatedCount, setValidatedCount] = useState(0);
  const mappingReady = Boolean(mapping.email && mapping.full_name && mapping.email !== mapping.full_name);
  const validate = (onlySelected: boolean) => {
    if (!preview) return;
    const indexes = onlySelected ? selected.map((key) => Number(key) - 2) : undefined;
    setIssues(validateStaffPreview(preview, mapping, indexes));
    setValidatedCount(onlySelected ? selected.length : preview.rows.length);
  };
  return (
    <AccessGate permission="staff.manage">
      <div className="space-y-5">
        <UnsavedChangesDialog dirty={Boolean(preview) || busy} />
        <PageHeader
          title="Import validation"
          description="Staff CSV · dry run only · no accounts are created"
        />
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => fileRef.current?.click()} disabled={busy}>
            <Upload />
            {busy ? "Reading…" : "Choose CSV"}
          </Button>
          {preview && <Button variant="ghost" onClick={() => {
            setPreview(null); setIssues(null); setSelected([]); setFilename(""); setPage(0);
          }}>Clear preview</Button>}
          <Button
            variant="outline"
            onClick={() =>
              downloadText("staff-template.csv", createCsv(["full_name", "email"], []))
            }
          >
            <Download />
            Blank template
          </Button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          aria-label="Staff CSV file"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            setError(null);
            setIssues(null);
            setPreview(null);
            setSelected([]);
            setBusy(true);
            setPage(0);
            try {
              if (
                !file.name.toLowerCase().endsWith(".csv") ||
                file.size > CSV_MAX_BYTES ||
                !file.size
              )
                throw new Error("Choose a nonempty CSV file, up to 5 MB.");
              const parsed = parseCsv(await file.text());
              if (!parsed.columns.length || !parsed.rows.length)
                throw new Error("The file contains no data rows.");
              setPreview(parsed);
              setFilename(file.name);
              setMapping({
                full_name: parsed.columns.includes("full_name") ? "full_name" : "",
                email: parsed.columns.includes("email") ? "email" : "",
              });
            } catch (err) {
              setError(err instanceof Error ? err.message : "The file could not be read.");
            } finally {
              setBusy(false);
              e.target.value = "";
            }
          }}
        />
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        {preview && (
          <>
            <p className="break-all text-sm text-muted-foreground">
              {filename} · {preview.rows.length} rows · {preview.columns.length} columns
            </p>
            <div className="grid max-w-xl gap-4 sm:grid-cols-2">
              {(["full_name", "email"] as const).map((field) => (
                <div key={field} className="space-y-1.5">
                  <Label htmlFor={`map-${field}`}>
                    {field === "email" ? "Email column" : "Full name column"}
                  </Label>
                  <Select
                    value={mapping[field]}
                    onValueChange={(value) => {
                      setMapping((m) => ({ ...m, [field]: value }));
                      setIssues(null);
                    }}
                  >
                    <SelectTrigger id={`map-${field}`}>
                      <SelectValue placeholder="Select source column" />
                    </SelectTrigger>
                    <SelectContent>
                      {preview.columns.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ))}
            </div>
            <Button
              disabled={!mappingReady}
              onClick={() => validate(false)}
            >
              <FileCheck2 />
              Validate rows
            </Button>
            {issues && (
              <div role="status" className="space-y-2">
                <p className={issues.length ? "text-sm text-destructive" : "text-sm text-success"}>
                  {issues.length
                    ? `${issues.length} validation issues`
                    : `${validatedCount} rows passed file validation. Nothing was imported.`}
                </p>
                {issues.length > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      downloadText(
                        "validation-errors.csv",
                        createCsv(
                          ["Row", "Field", "Issue"],
                          issues.map((i) => [String(i.row), i.field, i.message]),
                        ),
                      )
                    }
                  >
                    <Download />
                    Download issues
                  </Button>
                )}
                {issues.slice(0, 20).map((i, n) => (
                  <p key={n} className="text-xs text-muted-foreground">
                    Row {i.row} · {i.field}: {i.message}
                  </p>
                ))}
              </div>
            )}
            <DataTable
              columns={preview.columns.map((c) => ({
                key: c,
                label: c,
                render: (row: Record<string, string>) => (
                  <span className="whitespace-pre-wrap">{row[c] ?? ""}</span>
                ),
              }))}
              rows={preview.rows.slice(page * 20, (page + 1) * 20)}
              rowKey={(row) => String(preview.rows.indexOf(row) + 2)}
              page={page}
              pageSize={20}
              total={preview.rows.length}
              onPageChange={setPage}
              selection={{
                keys: selected,
                onChange: (keys) => { setSelected(keys); setIssues(null); },
                actions: <Button variant="outline" size="sm" disabled={!mappingReady} onClick={() => validate(true)}><FileCheck2 />Validate selected</Button>,
              }}
            />
          </>
        )}
        <p className="text-xs text-muted-foreground">
          File-only checks · 5 MB / 1,000 rows maximum · duplicates against existing staff and
          persistent imports await database inspection.
        </p>
      </div>
    </AccessGate>
  );
}
