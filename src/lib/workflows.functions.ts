import {createServerFn} from "@tanstack/react-start";
import {requireSupabaseAuth} from "@/integrations/supabase/auth-middleware";
import {workflowInput,workflowListInput,type WorkflowRow} from "./workflows";
import {minorToInrText} from "./money";
import {searchTerm} from "./query-filters";
export const saveWorkflow=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator(v=>workflowInput.parse(v)).handler(async({context,data})=>{
 const {data:id,error}=data.kind==="variations"?await context.supabase.rpc("variation_action",{p:data.record}):data.kind==="formulations"?await context.supabase.rpc("save_formulation",{p:data.record}):await context.supabase.rpc("production_action",{p:data.record});
 if(error) throw new Error("Action refused. Check permissions, revision, required stage, available materials and known material costs.");return {id};
});
export const listWorkflows=createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).inputValidator(v=>workflowListInput.parse(v)).handler(async({context,data})=>{
 const {data:allowed,error:denied}=await context.supabase.rpc("has_permission",{p_permission:data.kind==="variations"?"catalog.view":"manufacturing.manage"});if(denied||!allowed)throw new Error("Not authorized");
 const table=data.kind==="variations"?"product_variations":data.kind==="formulations"?"formulations":"production_batches";
 let query=context.supabase.from(table).select("*",{count:"exact"});const term=searchTerm(data.q);if(term)query=query.ilike(data.kind==="variations"?"sku":data.kind==="formulations"?"name":"batch_code",`%${term}%`);
 const {data:rows,error,count}=await query.order("created_at",{ascending:false}).order("id").range(data.page*25,data.page*25+24);if(error)throw new Error("Records could not be loaded");
 let costs=new Map<string,number>();if(data.kind==="production"&&rows?.length){const {data:canCost}=await context.supabase.rpc("has_permission",{p_permission:"manufacturing.costs.view"});if(canCost){const {data:values,error:costError}=await context.supabase.from("production_costs").select("id,material_cost_minor,additional_cost_minor").in("id",rows.map(r=>r.id));if(costError)throw new Error("Costs could not be loaded");costs=new Map(values?.map(v=>[v.id,v.material_cost_minor+v.additional_cost_minor]));}}
 return {total:count??0,rows:(rows??[]).map(row=>{const values:Record<string,string>={};for(const [key,value] of Object.entries(row)){if(typeof value==="string")values[key]=value;else if(typeof value==="number")values[key]=key.endsWith("_minor")?minorToInrText(value):String(value);}return {id:row.id,name:"sku" in row?row.sku:"batch_code" in row?row.batch_code:row.name,status:"status" in row?row.status:"pricing_approved" in row?row.pricing_approved?"Approved":"Draft":"Saved",revision:row.revision,values,lines:"lines" in row&&Array.isArray(row.lines)?row.lines.map(raw=>{const l=raw as Record<string,unknown>;return {material_id:String(l["material_id"]),quantity:String(l["quantity"])};}):[],total_minor:costs.get(row.id)??null} satisfies WorkflowRow;})};
});
