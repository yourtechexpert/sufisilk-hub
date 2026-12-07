/** Retail identifiers are validated, never allocated or represented as GS1 registered. */
export function isValidGtin(value: string): boolean {
  if (!/^(?:\d{8}|\d{12}|\d{13}|\d{14})$/.test(value)) return false;
  const digits = [...value].map(Number);
  const check = digits.pop();
  const total = digits.reverse().reduce((sum, digit, index) => sum + digit * (index % 2 === 0 ? 3 : 1), 0);
  return check === (10 - (total % 10)) % 10;
}

export function barcodeProblem(value: string): string | null {
  if (!value.trim()) return "Enter an internal barcode.";
  if (value !== value.trim()) return "Remove leading or trailing spaces.";
  if (!/^[\x20-\x7E]{1,80}$/.test(value)) return "Use 1–80 printable ASCII characters.";
  return null;
}

export type LabelSettings = { width: number; height: number; copies: number };
export function labelProblem(settings: LabelSettings): string | null {
  if (!Number.isFinite(settings.width) || settings.width < 25 || settings.width > 210)
    return "Label width must be between 25 and 210 mm.";
  if (!Number.isFinite(settings.height) || settings.height < 15 || settings.height > 297)
    return "Label height must be between 15 and 297 mm.";
  if (!Number.isInteger(settings.copies) || settings.copies < 1 || settings.copies > 100)
    return "Choose 1–100 copies.";
  return null;
}

/** Scanner keystrokes are ordinary input; scanning does not authorize a record lookup. */
export function scannerValue(value: string): string {
  return value.replace(/[\r\n]+$/, "");
}