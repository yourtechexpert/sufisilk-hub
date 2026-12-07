/** Convert decimal INR text to integer paise without floating-point multiplication. */
export function inrToMinorUnits(value: string): number | null {
  const match = /^(-?)(\d+)(?:\.(\d{1,2}))?$/.exec(value.trim());
  if (!match || !match[2]) return null;
  const magnitude = BigInt(match[2]) * 100n + BigInt((match[3] ?? "").padEnd(2, "0"));
  const signed = match[1] === "-" ? -magnitude : magnitude;
  if (signed > BigInt(Number.MAX_SAFE_INTEGER) || signed < BigInt(Number.MIN_SAFE_INTEGER)) return null;
  return Number(signed);
}

export function formatInr(minorUnits: number): string {
  if (!Number.isSafeInteger(minorUnits)) throw new Error("Money must be integer minor units.");
  const magnitude = Math.abs(minorUnits);
  const rupees = Math.floor(magnitude / 100);
  const paise = String(magnitude % 100).padStart(2, "0");
  return `${minorUnits < 0 ? "−" : ""}₹${new Intl.NumberFormat("en-IN").format(rupees)}.${paise}`;
}
/** Preserve every paise when returning stored amounts to editable decimal text. */
export function minorToInrText(value: number): string {
  if (!Number.isSafeInteger(value)) throw new Error("Money must be integer minor units.");
  const n = BigInt(value); const magnitude = n < 0n ? -n : n;
  return `${n < 0n ? "-" : ""}${magnitude / 100n}.${String(magnitude % 100n).padStart(2, "0")}`;
}
