import { z } from "zod";
import { minorMoney, quantityText } from "./registers";
const uuid = z.uuid();
export const referenceInput = z.object({kind:z.enum(["suppliers","materials","warehouses","products","variations","formulations","customers"]),q:z.string().max(100).default("")});
export const purchaseLineSchema = z.object({material_id:uuid, quantity:quantityText, unit_price_minor:minorMoney});
export const purchaseCreateSchema = z.object({action:z.literal("create"),operation_key:uuid,supplier_id:uuid,warehouse_id:uuid,notes:z.string().max(10000),lines:z.array(purchaseLineSchema).min(1).max(50)}).refine(v => new Set(v.lines.map(l => l.material_id)).size === v.lines.length,"Choose each material once");
export const purchaseActionSchema = z.discriminatedUnion("action",[
  purchaseCreateSchema,
  z.object({action:z.enum(["approve","cancel"]),id:uuid,revision:z.number().int().positive()}),
  z.object({action:z.literal("receive"),id:uuid,revision:z.number().int().positive(),operation_key:uuid,material_id:uuid,quantity:quantityText,lot_code:z.string().max(80).optional(),expiry_date:z.union([z.iso.date(),z.literal("")]).optional()}),
]);
export const stockActionSchema = z.object({kind:z.enum(["adjust","transfer"]),material_id:uuid,warehouse_id:uuid,destination_id:z.union([uuid,z.literal("")]),quantity:z.string().regex(/^-?[0-9]{1,9}(\.[0-9]{1,3})?$/).refine(v => Number(v)!==0,"Quantity cannot be zero"),reason:z.string().trim().min(1).max(500),lot_id:z.union([uuid,z.literal("")]).optional(),operation_key:uuid}).superRefine((v,ctx)=>{
  if(v.kind==="transfer" && (Number(v.quantity)<=0 || !v.destination_id || v.destination_id===v.warehouse_id)) ctx.addIssue({code:"custom",message:"Transfers require a positive quantity and different warehouses"});
});
export const operationListInput = z.object({kind:z.enum(["purchases","balances","movements","finished"]),q:z.string().max(100).default(""),page:z.number().int().min(0).max(10000).default(0)});
export type PurchaseLine = z.infer<typeof purchaseLineSchema> & {received:string};
export type OperationRow = {id:string;name:string;status:string;revision:number;lines:PurchaseLine[];quantity:string;unit:string;warehouse:string;material:string;date:string};
/** Exact three-decimal quantities times integer paise, rounded half-up once. */
export function lineTotal(quantity:string,minor:number):number {
  quantityText.parse(quantity); minorMoney.parse(minor);
  const [whole,fraction=""] = quantity.split(".");
  const scaled=BigInt(whole ?? "0")*1000n+BigInt(fraction.padEnd(3,"0"));
  const total=(scaled*BigInt(minor)+500n)/1000n;
  if(total>BigInt(Number.MAX_SAFE_INTEGER)) throw new Error("Amount exceeds supported limit");
  return Number(total);
}
export function purchaseTotal(lines:readonly {quantity:string;unit_price_minor:number}[]):number {
  const total=lines.reduce((sum,line)=>sum+BigInt(lineTotal(line.quantity,line.unit_price_minor)),0n);
  if(total>BigInt(Number.MAX_SAFE_INTEGER)) throw new Error("Amount exceeds supported limit");
  return Number(total);
}
