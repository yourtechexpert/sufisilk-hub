import {z} from "zod";
import {quantityText} from "./registers";
import {lineTotal} from "./operations";
export const comparisonSchema=z.object({material_id:z.union([z.uuid(),z.literal("")]),quantity:z.union([quantityText,z.literal("")]),page:z.number().int().min(0).max(10000)});
export function comparisonSearch(s:Record<string,unknown>){return {material_id:typeof s["material_id"]==="string"?s["material_id"]:"",quantity:typeof s["quantity"]==="string"?s["quantity"]:"",page:typeof s["page"]==="number"&&Number.isFinite(s["page"])?Math.max(0,Math.min(10000,Math.floor(s["page"]))):0};}
export function quotationQuantityCost(quantity:string,minimum:string,unitPrice:number):number|null {quantityText.parse(quantity);quantityText.parse(minimum);if(Number(quantity)<Number(minimum))return null;return lineTotal(quantity,unitPrice);}

export function indiaDate(date:Date):string {
 const parts=new Intl.DateTimeFormat("en",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(date);
 return `${parts.find(p=>p.type==="year")?.value}-${parts.find(p=>p.type==="month")?.value}-${parts.find(p=>p.type==="day")?.value}`;
}
