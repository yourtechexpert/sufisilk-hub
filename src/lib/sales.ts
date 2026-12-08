import {z} from "zod";
import {minorMoney} from "./registers";
const base={id:z.uuid(),revision:z.number().int().positive()};
export const orderCreateSchema=z.object({action:z.literal("create"),operation_key:z.uuid(),customer_id:z.uuid(),warehouse_id:z.uuid(),channel:z.enum(["manual","website","wholesale","amazon","flipkart","myntra"]),payment_method:z.enum(["prepaid","cod"]),notes:z.string().max(10000),lines:z.array(z.object({variation_id:z.uuid(),quantity:z.number().int().min(1).max(1000000),tax_bps:z.number().int().min(0).max(10000)})).min(1).max(50)}).refine(v=>new Set(v.lines.map(l=>l.variation_id)).size===v.lines.length,"Choose each variation once");
export const orderActionSchema=z.discriminatedUnion("action",[
 orderCreateSchema,
 z.object({...base,action:z.enum(["advance","cancel"]),scans:z.array(z.object({barcode:z.string().min(1).max(80),quantity:z.number().int().positive()})).max(50).optional()}),
 z.object({...base,action:z.literal("ship"),courier:z.string().trim().min(1).max(160),awb:z.string().trim().min(1).max(80),tracking_url:z.url().max(2000).refine(v=>v.startsWith("https://"),"Tracking URL must use HTTPS")}),
 z.object({...base,action:z.literal("payment"),operation_key:z.uuid(),kind:z.enum(["receipt","refund"]),amount_minor:minorMoney.refine(v=>v>0,"Amount must be positive"),reference:z.string().trim().min(1).max(160)}),
]);
export const orderListInput=z.object({q:z.string().max(100).default(""),page:z.number().int().min(0).max(10000).default(0)});
export type OrderRow={id:string;name:string;status:string;revision:number;total_minor:number;paid_minor:number;payment_method:string;channel:string;courier:string;awb:string;tracking_url:string;lines:{sku:string;barcode:string;quantity:number;unit_price_minor?:number|null;tax_minor?:number|null;price_channel?:string;channel_price_revision?:number|null;tax_rule_revision?:number|null}[]};
export function taxAmount(subtotal:number,bps:number):number {
 minorMoney.parse(subtotal);z.number().int().min(0).max(10000).parse(bps);
 const tax=(BigInt(subtotal)*BigInt(bps)+5000n)/10000n;
 if(tax>BigInt(Number.MAX_SAFE_INTEGER))throw new Error("Tax exceeds supported limit");return Number(tax);
}

export function addBarcodeScan(scans: Record<string,number>, barcode:string, expected:readonly {barcode:string;quantity:number}[]): Record<string,number> {
 const line=expected.find(l=>l.barcode===barcode);if(!line)throw new Error("Barcode is not on this order");
 const count=(scans[barcode]??0)+1;if(count>line.quantity)throw new Error("All units for this barcode were already scanned");
 return {...scans,[barcode]:count};
}
