import {createServerFn} from "@tanstack/react-start";
import {requireSupabaseAuth} from "@/integrations/supabase/auth-middleware";
import {reportSchema,reportDateBounds} from "./reports";
export const getReport=createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).inputValidator(v=>reportSchema.parse(v)).handler(async({context,data})=>{
 const permission=data.kind==="orders"?"orders.view":data.kind==="expenses"||data.kind==="payments"?"finance.view":data.kind==="purchases"?"suppliers.view":data.kind==="production"?"manufacturing.manage":"inventory.view";
 for(const p of ["reports.view",permission]){const {data:allowed,error}=await context.supabase.rpc("has_permission",{p_permission:p});if(error||!allowed)throw new Error("Not authorized for this report");}
 const table=data.kind==="orders"?"orders":data.kind==="expenses"?"expenses":data.kind==="payments"?"payment_records":data.kind==="purchases"?"purchase_orders":data.kind==="production"?"production_batches":"stock_movements";
 let query=context.supabase.from(table).select("*",{count:"exact"});const bounds=reportDateBounds(data.from,data.to);if(bounds.from)query=query.gte("created_at",bounds.from);if(bounds.to)query=query.lte("created_at",bounds.to);
 const {data:rows,count,error}=await query.order("created_at",{ascending:false}).order("id").range(data.page*25,data.page*25+24);if(error)throw new Error("Report could not be loaded");
 // Project only domain fields appropriate to the selected report. Never return raw rows.
 const columns=data.kind==="orders"?["number","status","channel","total_minor","paid_minor","created_at"]:data.kind==="expenses"?["name","category","amount_minor","expense_date","created_at"]:data.kind==="payments"?["order_id","kind","amount_minor","reference","created_at"]:data.kind==="purchases"?["number","supplier_id","status","created_at"]:data.kind==="production"?["batch_code","status","quantity","created_at"]:["material_id","warehouse_id","quantity","reason","created_at"];
 return {columns,total:count??0,rows:(rows??[]).map(row=>({id:row.id,values:columns.map(column=>String((row as Record<string,unknown>)[column]??""))}))};
});
export const auditReportExport=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator(v=>reportSchema.parse(v)).handler(async({context,data})=>{
 const {error}=await context.supabase.rpc("record_report_export",{p:data});if(error)throw new Error("Export was not authorized");return {ok:true};
});
