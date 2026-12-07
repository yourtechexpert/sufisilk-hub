export type MaterialUnit = "kg" | "g" | "l" | "ml" | "piece" | "pack" | "box";
export type ExactQuantity = { numerator: bigint; denominator: bigint };

export function decimalQuantity(value: string): ExactQuantity {
  const match = /^(\d+)(?:\.(\d{1,6}))?$/.exec(value.trim());
  if (!match?.[1]) throw new Error("Use a nonnegative decimal with at most six decimal places.");
  const fraction = match[2] ?? "";
  return { numerator: BigInt(match[1] + fraction), denominator: 10n ** BigInt(fraction.length) };
}

function multiply(a: ExactQuantity, b: ExactQuantity): ExactQuantity {
  return { numerator: a.numerator * b.numerator, denominator: a.denominator * b.denominator };
}
function divide(a: ExactQuantity, b: ExactQuantity): ExactQuantity {
  if (b.numerator <= 0n) throw new Error("Conversion values must be greater than zero.");
  return { numerator: a.numerator * b.denominator, denominator: a.denominator * b.numerator };
}

const units: Record<MaterialUnit, { kind: "mass" | "volume" | "count"; factor: bigint | null }> = {
  kg: { kind: "mass", factor: 1000n }, g: { kind: "mass", factor: 1n },
  l: { kind: "volume", factor: 1000n }, ml: { kind: "volume", factor: 1n },
  piece: { kind: "count", factor: 1n }, pack: { kind: "count", factor: null }, box: { kind: "count", factor: null },
};

/** Density is grams per millilitre; pack/box contents must be supplied per material. */
export function convertMaterialQuantity(
  value: string, from: MaterialUnit, to: MaterialUnit,
  options: { densityGPerMl?: string; piecesPerPack?: string; piecesPerBox?: string } = {},
): ExactQuantity {
  const source = units[from];
  const target = units[to];
  const factor = (unit: MaterialUnit): ExactQuantity => {
    const fixed = units[unit].factor;
    if (fixed !== null) return { numerator: fixed, denominator: 1n };
    const contents = unit === "pack" ? options.piecesPerPack : options.piecesPerBox;
    if (!contents) throw new Error("Specify the material's pack or box contents.");
    const quantity = decimalQuantity(contents);
    if (quantity.numerator <= 0n || quantity.numerator % quantity.denominator !== 0n)
      throw new Error("Pack and box contents must be positive whole pieces.");
    return quantity;
  };
  let base = multiply(decimalQuantity(value), factor(from));
  if (source.kind !== target.kind) {
    if (source.kind === "count" || target.kind === "count") throw new Error("Pieces cannot be converted to mass or volume.");
    if (!options.densityGPerMl) throw new Error("Material-specific density is required for mass-to-volume conversion.");
    const density = decimalQuantity(options.densityGPerMl);
    if (density.numerator <= 0n) throw new Error("Density must be greater than zero.");
    base = source.kind === "mass" ? divide(base, density) : multiply(base, density);
  }
  return divide(base, factor(to));
}

/** Round once, half up, only at the monetary output boundary. */
export function quantityCostMinorUnits(quantity: ExactQuantity, unitPriceMinor: number): number {
  if (!Number.isSafeInteger(unitPriceMinor) || unitPriceMinor < 0 || quantity.numerator < 0n || quantity.denominator <= 0n)
    throw new Error("Cost requires nonnegative exact quantities and integer minor units.");
  const total = quantity.numerator * BigInt(unitPriceMinor);
  const rounded = (2n * total + quantity.denominator) / (2n * quantity.denominator);
  if (rounded > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error("Cost exceeds the supported exact money range.");
  return Number(rounded);
}

export function totalBatchCostMinorUnits(costs: readonly number[]): number {
  let total = 0n;
  for (const cost of costs) {
    if (!Number.isSafeInteger(cost) || cost < 0) throw new Error("Every batch cost must be nonnegative integer minor units.");
    total += BigInt(cost);
  }
  if (total > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error("Batch cost exceeds the supported exact money range.");
  return Number(total);
}