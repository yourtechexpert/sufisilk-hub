import type { ImportPreview } from "./import-export";
import { CSV_MAX_BYTES } from "./import-export";
/** Browser-only file parsing is invoked from an upload event, never during SSR. */
export async function parseCatalogueExcel(file: File): Promise<ImportPreview> {
  if (!file.name.toLowerCase().endsWith(".xlsx") || file.size === 0 || file.size > CSV_MAX_BYTES)
    throw new Error("Choose an XLSX workbook up to 5 MB");
  const { readSheet } = await import("read-excel-file/browser");
  const rows = await readSheet(file, 1, { trim: false });
  return workbookRowsToPreview(rows);
}
export function workbookRowsToPreview(rows: readonly (readonly unknown[])[]): ImportPreview {
  if (rows.length === 0) throw new Error("Workbook is empty");
  if (rows.length > 1001) throw new Error("Workbook preview supports up to 1,000 rows");
  const header = rows[0] ?? [];
  const columns = header.map((value) => {
    if (typeof value !== "string") throw new Error("Workbook headers must be text");
    return value.trim();
  });
  if (columns.some((c) => !c) || new Set(columns).size !== columns.length)
    throw new Error("Workbook needs unique, nonempty column headers");
  const issues: ImportPreview["issues"] = [];
  const values = rows.slice(1).map((row, i) => {
    const result: Record<string, string> = {};
    if (row.length > columns.length)
      issues.push({ row: i + 2, field: "Workbook", message: "Row has more cells than headers" });
    for (const [j, key] of columns.entries()) {
      const value = row[j];
      if (value == null) result[key] = "";
      else if (typeof value === "string") result[key] = value;
      else if (key === "revision" && typeof value === "number" && Number.isSafeInteger(value))
        result[key] = String(value);
      else {
        issues.push({
          row: i + 2,
          field: key,
          message:
            "Use text cells to preserve exact original content (only revisions may be numbers)",
        });
        result[key] = "";
      }
    }
    return result;
  });
  return { columns, rows: values, issues };
}
