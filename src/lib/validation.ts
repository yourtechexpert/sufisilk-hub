/** Staff password policy: at least 12 characters with a letter and a number. */
export function passwordProblem(pw: string): string | null {
  if (pw.length < 12) return "Use at least 12 characters";
  if (!/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw))
    return "Include at least one letter and one number";
  return null;
}

const APPROVED_ORIGINS = new Set([
  "https://hub.sufisilk.com",
  "https://context-keepsake-collective.lovable.app",
  "https://id-preview--daee8cd6-380a-4f50-a006-1991e9a4538d.lovable.app",
  "http://localhost:8080",
]);
/** Fixed recovery destination; never consume a caller-provided return URL. */
export function resetDestination(origin: string): string | null {
  return APPROVED_ORIGINS.has(origin) ? `${origin}/reset-password` : null;
}
