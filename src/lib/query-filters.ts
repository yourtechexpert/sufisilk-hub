/** Remove PostgREST filter grammar from search text, not from the displayed input. */
export function searchTerm(value: string): string {
  return value
    .replace(/[^\p{L}\p{N}@._+\s-]/gu, "")
    .trim()
    .slice(0, 120);
}
export function indiaDayBoundary(value: string, end = false): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const timestamp = `${value}T${end ? "23:59:59.999" : "00:00:00.000"}+05:30`;
  return Number.isNaN(Date.parse(timestamp)) ? null : timestamp;
}
