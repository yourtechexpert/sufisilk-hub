import { z } from "zod";
const id = z.uuid(),
  revision = z.number().int().positive();
export const countedQuantity = z.string().regex(/^[0-9]{1,9}(\.[0-9]{1,3})?$/);
export const traceAction = z.discriminatedUnion("action", [
  z.object({ action: z.literal("enable"), material_id: id }),
  z.object({
    action: z.enum(["approve", "reject"]),
    id,
    revision,
    notes: z.string().trim().min(1).max(2000),
  }),
  z.object({
    action: z.literal("count"),
    operation_key: id,
    material_id: id,
    warehouse_id: id,
    lot_id: z.union([id, z.literal("")]),
    counted_quantity: countedQuantity,
    reason: z.string().trim().min(1).max(500),
  }),
  z.object({ action: z.enum(["post", "cancel"]), operation_key: id, id, revision }),
]);
export const traceList = z.object({
  kind: z.enum(["lots", "counts", "movements"]),
  q: z.string().max(100).default(""),
  page: z.number().int().min(0).max(10000).default(0),
});
export type TraceRow = {
  id: string;
  name: string;
  material: string;
  unit: string;
  warehouse: string;
  quantity: string;
  status: string;
  revision: number;
  source: string;
  date: string;
  notes: string;
};
export function traceSearch(s: Record<string, unknown>) {
  return {
    q: typeof s["q"] === "string" ? s["q"] : "",
    page: Math.max(0, Math.min(10000, Number(s["page"]) || 0)),
    kind: typeof s["kind"] === "string" ? s["kind"] : "lots",
  };
}
export function countDifference(system: string, counted: string) {
  countedQuantity.parse(system);
  countedQuantity.parse(counted);
  const scale = (s: string) => {
    const [w, f = ""] = s.split(".");
    return BigInt(w ?? "0") * 1000n + BigInt(f.padEnd(3, "0"));
  };
  const difference = scale(counted) - scale(system);
  const magnitude = difference < 0n ? -difference : difference;
  return `${difference < 0n ? "-" : ""}${magnitude / 1000n}.${String(magnitude % 1000n).padStart(3, "0")}`;
}
