import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { manufacturingViewInput,manufacturingEstimateInput,materialViewRow,costViewRow,estimateResult } from "./manufacturing-views";
export const manufacturingView=createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).inputValidator(v=>manufacturingViewInput.parse(v)).handler(async({context,data})=>{
 if(data.kind==="costs"){const {data:result,error}=await context.supabase.rpc("manufacturing_cost_page",{p_q:data.q,p_page:data.page});if(error)throw new Error("Batch costs could not be loaded. Check your manufacturing-cost permission.");return {kind:"costs" as const,...z.object({rows:z.array(costViewRow),total:z.number()}).parse(result)};}
 const {data:result,error}=await context.supabase.rpc("manufacturing_material_page",{p_kind:data.kind,p_q:data.q,p_page:data.page});if(error)throw new Error("Materials could not be loaded. Check your inventory permission.");return {kind:data.kind,...z.object({rows:z.array(materialViewRow),total:z.number()}).parse(result)};
});
export const estimateManufacturing=createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).inputValidator(v=>manufacturingEstimateInput.parse(v)).handler(async({context,data})=>{
 const {data:result,error}=await context.supabase.rpc("manufacturing_estimate",{p:data});if(error)throw new Error("Estimate refused. Check your cost permission, recipe and warehouse.");return estimateResult.parse(result);
});
