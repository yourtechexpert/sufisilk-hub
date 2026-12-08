import {createServerFn} from "@tanstack/react-start";
import {requireSupabaseAuth} from "@/integrations/supabase/auth-middleware";
import {orderActionSchema,orderListInput,type OrderRow} from "./sales";
import {searchTerm} from "./query-filters";
export const orderAction=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator(v=>orderActionSchema.parse(v)).handler(async({context,data})=>{
 const {data:id,error}=await context.supabase.rpc("order_action",{p:data});if(error)throw new Error("Order action refused. Check permission, latest revision, available stock, stage and payment amount.");return {id};
});
export const listOrders=createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).inputValidator(v=>orderListInput.parse(v)).handler(async({context,data})=>{
 const {data:allowed,error:denied}=await context.supabase.rpc("has_permission",{p_permission:"orders.view"});if(denied||!allowed)throw new Error("Not authorized");
 let query=context.supabase.from("orders").select("*,customers(name)",{count:"exact"});const term=searchTerm(data.q);if(term)query=query.ilike("notes",`%${term}%`);
 const {data:rows,error,count}=await query.order("created_at",{ascending:false}).order("id").range(data.page*25,data.page*25+24);if(error)throw new Error("Orders could not be loaded");
 return {total:count??0,rows:(rows??[]).map(row=>({id:row.id,name:`ORD-${row.number} · ${row.customers?.name??"Customer"}`,status:row.status,revision:row.revision,total_minor:row.total_minor,paid_minor:row.paid_minor,payment_method:row.payment_method,channel:row.channel,courier:row.courier,awb:row.awb,tracking_url:row.tracking_url,lines:Array.isArray(row.lines)?row.lines.map(raw=>{const ln=raw as Record<string,unknown>;return {sku:String(ln["sku"]),barcode:String(ln["barcode"]??""),quantity:Number(ln["quantity"]),unit_price_minor:typeof ln["unit_price_minor"]==="number"?ln["unit_price_minor"]:null,tax_minor:typeof ln["tax_minor"]==="number"?ln["tax_minor"]:null,price_channel:String(ln["price_channel"]??"base"),channel_price_revision:typeof ln["channel_price_revision"]==="number"?ln["channel_price_revision"]:null,tax_rule_revision:typeof ln["tax_rule_revision"]==="number"?ln["tax_rule_revision"]:null};}):[]}) satisfies OrderRow)};
});
