import {z} from "zod";
import {createServerFn} from "@tanstack/react-start";
import {requireSupabaseAuth} from "@/integrations/supabase/auth-middleware";
import {referenceInput,operationListInput,purchaseActionSchema,stockActionSchema,type OperationRow} from "./operations";
import {searchTerm} from "./query-filters";
export const listReferences=createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).inputValidator(v=>referenceInput.parse(v)).handler(async({context,data})=>{
  const {data:rows,error}=await context.supabase.rpc("reference_choices",{p_kind:data.kind,p_q:data.q});
  if(error)throw new Error("Choices could not be loaded or access is restricted");
  return z.array(z.object({id:z.uuid(),name:z.string()})).parse(rows);
});
export const listOperations=createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).inputValidator(v=>operationListInput.parse(v)).handler(async({context,data})=>{
  const {data:allowed,error:denied}=await context.supabase.rpc("has_permission",{p_permission:data.kind==="purchases"?"suppliers.view":"inventory.view"});
  if(denied || !allowed) throw new Error("Not authorized");
  if(data.kind==="purchases"){
    let query=context.supabase.from("purchase_orders").select("*,suppliers(name),warehouses(name)",{count:"exact"});
    const term=searchTerm(data.q);if(term) query=query.ilike("notes",`%${term}%`);
    const {data:rows,error,count}=await query.order("created_at",{ascending:false}).order("id").range(data.page*25,data.page*25+24);
    if(error) throw new Error("Purchases could not be loaded");
    return {total:count??0,rows:(rows??[]).map(row=>({id:row.id,name:`PO-${row.number} · ${row.suppliers?.name ?? "Supplier"}`,status:row.status,revision:row.revision,lines:Array.isArray(row.lines)?row.lines.map(raw=>{const ln=raw as Record<string,unknown>;return {material_id:String(ln["material_id"]),quantity:String(ln["quantity"]),unit_price_minor:Number(ln["unit_price_minor"]),received:String(ln["received"])};}):[],quantity:"",unit:"",warehouse:row.warehouses?.name??"",material:"",date:row.created_at}) satisfies OperationRow)};
  }
  if(data.kind==="finished"){
    const {data:result,error}=await context.supabase.rpc("finished_stock_page",{p_q:data.q,p_page:data.page});if(error)throw new Error("Finished stock could not be loaded");
    const parsed=z.object({total:z.number(),rows:z.array(z.object({id:z.uuid(),name:z.string(),reserved:z.number(),available:z.number(),warehouse:z.string(),variation_id:z.uuid(),created_at:z.string()}))}).parse(result);
    return {total:parsed.total,rows:parsed.rows.map(r=>({id:r.id,name:r.name,status:`${r.reserved} reserved`,revision:0,lines:[],quantity:String(r.available),unit:"units available",warehouse:r.warehouse,material:r.variation_id,date:r.created_at}) satisfies OperationRow)};
  }

  const table=data.kind==="balances"?"stock_balances":"stock_movements";
  let query=context.supabase.from(table).select("*,materials!inner(name,unit),warehouses(name)",{count:"exact"});
  const term=searchTerm(data.q);if(term) query=query.ilike("materials.name",`%${term}%`);
  const {data:rows,error,count}=await query.order("created_at",{ascending:false}).order("id").range(data.page*25,data.page*25+24);
  if(error) throw new Error("Inventory could not be loaded");
  return {total:count??0,rows:(rows??[]).map(row=>({id:row.id,name:row.materials?.name??"Material",status:"reason" in row?row.reason:"Available",revision:0,lines:[],quantity:String(row.quantity),unit:row.materials?.unit??"",warehouse:row.warehouses?.name??"",material:row.material_id,date:row.created_at}) satisfies OperationRow)};
});
export const purchaseAction=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator(v=>purchaseActionSchema.parse(v)).handler(async({context,data})=>{
  const {data:id,error}=await context.supabase.rpc("purchase_action",{p:data});
  if(error) throw new Error("Purchase action refused. Check permission, latest revision, approval and outstanding quantity.");
  return {id};
});
export const stockAction=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator(v=>stockActionSchema.parse(v)).handler(async({context,data})=>{
  const {error}=await context.supabase.rpc("stock_action",{p:data});
  if(error) throw new Error("Movement refused. Check permission, available stock and warehouse selection.");
  return {operation_key:data.operation_key};
});
