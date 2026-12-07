import Papa from "papaparse";
import {catalogueImportRecord} from "./catalogue-import-schema";

export const CSV_MAX_BYTES = 5 * 1024 * 1024;
export const CSV_MAX_ROWS = 1000;
export type ImportIssue = { row: number; field: string; message: string };
export type ImportPreview = {
  columns: string[];
  rows: Record<string, string>[];
  issues: ImportIssue[];
};

export function parseCsv(text: string): ImportPreview {
  if (new TextEncoder().encode(text).length > CSV_MAX_BYTES)
    throw new Error("CSV files must be 5 MB or smaller.");
  const parsed = Papa.parse<Record<string, string>>(text.replace(/^\uFEFF/, ""), {
    header: true,
    skipEmptyLines: "greedy",
    dynamicTyping: false,
    transformHeader: (header) => header.trim(),
    preview: CSV_MAX_ROWS + 1,
  });
  if (parsed.data.length > CSV_MAX_ROWS)
    throw new Error("Preview supports up to 1,000 rows. Split larger files before validation.");
  // Papa defaults to commas when a valid one-column file has no detectable delimiter.
  const issues = parsed.errors
    .filter((e) => e.code !== "UndetectableDelimiter")
    .map((e) => ({ row: (e.row ?? 0) + 2, field: "CSV", message: e.message }));
  if (parsed.meta.renamedHeaders && Object.keys(parsed.meta.renamedHeaders).length) {
    issues.push({ row: 1, field: "CSV", message: "Duplicate column names are not allowed." });
  }
  return { columns: parsed.meta.fields ?? [], rows: parsed.data, issues };
}

/** Dry-run only. It never writes, invites an account or changes staff permissions. */
export function validateStaffPreview(
  preview: ImportPreview,
  mapping: { full_name: string; email: string },
  selectedRows?: readonly number[],
): ImportIssue[] {
  const issues = [...preview.issues];
  const emails = new Set<string>();
  for (const field of ["full_name", "email"] as const) {
    if (!preview.columns.includes(mapping[field]))
      issues.push({ row: 1, field, message: "Map a source column." });
  }
  const selected = selectedRows ? new Set(selectedRows) : null;
  // Scan the whole file for duplicates, but retain original row numbers for a subset.
  preview.rows.forEach((row, index) => {
    const include = !selected || selected.has(index);
    const name = row[mapping.full_name]?.trim() ?? "";
    const email = row[mapping.email]?.trim().toLowerCase() ?? "";
    if (include && !name)
      issues.push({ row: index + 2, field: "full_name", message: "Full name is required." });
    if (include && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      issues.push({ row: index + 2, field: "email", message: "Valid email is required." });
    if (include && email && emails.has(email))
      issues.push({ row: index + 2, field: "email", message: "Duplicate email in this file." });
    if (email) emails.add(email);
  });
  return issues;
}

/** Spreadsheet software must not interpret untrusted content as a formula. */
export function safeCsvCell(value: string): string {
  return /^[\s\u0000-\u001f]*[=+\-@]/.test(value) || /^[\t\r\n]/.test(value) ? `'${value}` : value;
}

export function createCsv(columns: string[], rows: string[][]): string {
  return Papa.unparse([columns.map(safeCsvCell), ...rows.map((row) => row.map(safeCsvCell))], {
    newline: "\r\n",
  });
}

export function downloadText(filename: string, content: string, mime = "text/csv;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Catalogue dry-run keeps source descriptions intact and detects duplicates across the entire file. */
export function validateCataloguePreview(preview:ImportPreview,selectedRows?:readonly number[]) {
 const selected=selectedRows?new Set(selectedRows):null;const issues=[...preview.issues];const records:{row:number;record:ReturnType<typeof catalogueImportRecord.parse>}[]=[];
 for(const field of ["name","slug","product_type","description","short_description"])if(!preview.columns.includes(field))issues.push({row:1,field,message:"Required catalogue column is missing"});
 const counts=new Map<string,number>();for(const row of preview.rows){const slug=row["slug"]??"";counts.set(slug,(counts.get(slug)??0)+1);}
 preview.rows.forEach((row,index)=>{if(selected&&!selected.has(index))return;const candidate={...row,...(row["id"]?{id:row["id"]}:{}),...(row["revision"]?{revision:Number(row["revision"])}:{})};if(!row["id"])delete candidate["id"];if(!row["revision"])delete candidate["revision"];
 const parsed=catalogueImportRecord.safeParse(candidate);if((counts.get(row["slug"]??"")??0)>1)issues.push({row:index+2,field:"slug",message:"Duplicate slug in this file"});if(row["id"]&&!row["revision"])issues.push({row:index+2,field:"revision",message:"Existing products require their expected revision"});
 if(!parsed.success)for(const issue of parsed.error.issues)issues.push({row:index+2,field:issue.path.join("."),message:issue.message});else records.push({row:index+2,record:parsed.data});
 });return {issues,records};
}
