/** Staff password policy: at least 12 characters with a letter and a number. */
export function passwordProblem(pw: string): string | null {
  if (pw.length < 12) return "Use at least 12 characters";
  if (!/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw)) return "Include at least one letter and one number";
  return null;
}
