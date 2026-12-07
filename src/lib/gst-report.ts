import {z} from "zod";
import {financeDateRange} from "./finance-summary";
export const gstReportInput=financeDateRange.and(z.object({channel:z.enum(["","manual","website","wholesale","amazon","flipkart","myntra"]),warehouse_id:z.union([z.uuid(),z.literal("")]),page:z.number().int().min(0).max(10000)}));
const minor=z.string().regex(/^[0-9]+$/);
export const gstReportResult=z.object({total:z.number(),invoice_count:z.number(),invoice_total_minor:minor,accounting_credit_minor:minor,notice:z.string(),rows:z.array(z.object({customer_type:z.string(),channel:z.string(),hsn:z.string(),tax_bps:z.number(),invoice_count:z.number(),taxable_minor:minor,cgst_minor:minor,sgst_minor:minor,utgst_minor:minor,igst_minor:minor}))});
export function gstReportSearch(s:Record<string,unknown>){return {from:typeof s["from"]==="string"?s["from"]:"",to:typeof s["to"]==="string"?s["to"]:"",channel:typeof s["channel"]==="string"?s["channel"]:"",warehouse_id:typeof s["warehouse_id"]==="string"?s["warehouse_id"]:"",page:Math.max(0,Math.min(10000,Number(s["page"])||0))};}
