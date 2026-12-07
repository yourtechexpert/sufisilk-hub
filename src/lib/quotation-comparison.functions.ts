import {z} from "zod";
import {createServerFn} from "@tanstack/react-start";
import {requireSupabaseAuth} from "@/integrations/supabase/auth-middleware";
import {comparisonSchema,indiaDate} from "./quotation-comparison";
export const compareQuotations=createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).inputValidator(v=>comparisonSchema.parse(v)).handler(async({context,data})=>{
 const {data:allowed,error:denied}=await context.supabase.rpc("has_permission",{p_permission:"suppliers.view"});if(denied||!allowed)throw new Error("Not authorized");
 if(!data.material_id)return {rows:[],total:0};
 const today=indiaDate(new Date());
 const {data:result,error}=await context.supabase.rpc("compare_supplier_quotes",{p_material:data.material_id,p_date:today,p_page:data.page});
 if(error)throw new Error("Quotations could not be compared");
 return z.object({total:z.number(),rows:z.array(z.object({id:z.uuid(),name:z.string(),supplier_fragrance_name:z.string(),minimum_quantity:z.number(),unit_price_minor:z.number().int(),valid_until:z.string(),suppliers:z.object({name:z.string()}),materials:z.object({name:z.string(),unit:z.string()})}))}).parse(result);
});
