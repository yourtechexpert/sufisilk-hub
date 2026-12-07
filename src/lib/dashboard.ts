import { z } from "zod";
import { financeDateRange } from "./finance-summary";
export const dashboardRange=financeDateRange;
const count=z.number().nullable();const amount=z.string().nullable();
export const dashboardData=z.object({orders:count,order_value_minor:amount,customers:count,receipts_minor:amount,refunds_minor:amount,expenses_minor:amount,purchase_approvals:count,quality_approvals:count,pending_shipments:count,production_in_progress:count,finished_available:count,low_stock:count,expiring_lots:count,raw_value_minor:amount,raw_value_incomplete:z.boolean().nullable(),channels:z.array(z.object({channel:z.string(),orders:z.number(),value_minor:z.string()})).nullable(),recent_orders:z.array(z.object({id:z.uuid(),number:z.string(),status:z.string(),channel:z.string(),total_minor:z.string(),created_at:z.string()})).nullable()});
export type DashboardData=z.infer<typeof dashboardData>;
export const DASHBOARD_PRESETS=["Today","Yesterday","Last 7 days","Last 30 days","Current month","Previous month","Financial year"] as const;
export function businessToday(){return new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());}
export function dashboardPreset(preset:string,today:string){
 z.iso.date().parse(today);const d=new Date(`${today}T00:00:00Z`);const year=d.getUTCFullYear();const month=d.getUTCMonth();const iso=(value:Date)=>value.toISOString().slice(0,10);const day=(offset:number)=>iso(new Date(d.getTime()+offset*86400000));
 switch(preset){case "Today":return {from:today,to:today};case "Yesterday":return {from:day(-1),to:day(-1)};case "Last 7 days":return {from:day(-6),to:today};case "Current month":return {from:iso(new Date(Date.UTC(year,month,1))),to:today};case "Previous month":return {from:iso(new Date(Date.UTC(year,month-1,1))),to:iso(new Date(Date.UTC(year,month,0)))};case "Financial year":return {from:`${month<3?year-1:year}-04-01`,to:today};default:return {from:day(-29),to:today};}
}
export function dashboardSearch(s:Record<string,unknown>):{from?:string;to?:string}{return {...(typeof s["from"]==="string"?{from:s["from"]}:{}),...(typeof s["to"]==="string"?{to:s["to"]}:{})};}
