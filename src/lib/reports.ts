import {z} from "zod";
export const REPORT_KINDS=["orders","expenses","payments","purchases","production","inventory"] as const;
export type ReportKind=typeof REPORT_KINDS[number];
export const reportSchema=z.object({kind:z.enum(REPORT_KINDS),from:z.union([z.iso.date(),z.literal("")]),to:z.union([z.iso.date(),z.literal("")]),page:z.number().int().min(0).max(10000)}).refine(v=>!v.from||!v.to||v.from<=v.to,"Start date must not be after end date");
export function reportSearch(s:Record<string,unknown>){return {kind:typeof s["kind"]==="string"?s["kind"]:"orders",from:typeof s["from"]==="string"?s["from"]:"",to:typeof s["to"]==="string"?s["to"]:"",page:typeof s["page"]==="number"&&Number.isFinite(s["page"])?Math.max(0,Math.min(10000,Math.floor(s["page"]))):0};}
export function reportDateBounds(from:string,to:string){
 const parsed=reportSchema.parse({kind:"orders",from,to,page:0});
 return {from:parsed.from?`${parsed.from}T00:00:00+05:30`:null,to:parsed.to?`${parsed.to}T23:59:59.999999+05:30`:null};
}
