import Papa from "papaparse";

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
