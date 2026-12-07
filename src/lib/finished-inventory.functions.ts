import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { finishedActionInput,finishedListInput } from "./finished-inventory";
import { z } from "zod";
import { searchTerm } from "./query-filters";
export const finishedStockAction=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator(v=>finishedActionInput.parse(v)).handler(async({context,data})=>{
 const {data:id,error}=await context.supabase.rpc("finished_stock_action",{p:data});if(error)throw new Error("Action refused. Check available versus reserved stock, latest count revision and permissions. Recount if stock changed.");return {id};
});
export const listFinishedInventory=createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).inputValidator(v=>finishedListInput.parse(v)).handler(async({context,data})=>{
 const {data:allowed,error:denied}=await context.supabase.rpc("has_permission",{p_permission:"inventory.view"});if(denied||!allowed)throw new Error("Not authorized");
 const {data:result,error}=await context.supabase.rpc("finished_inventory_page",{p_kind:data.kind,p_q:searchTerm(data.q),p_page:data.page});
 if(error)throw new Error("Finished inventory could not be loaded");
 return z.object({total:z.number(),rows:z.array(z.object({id:z.uuid(),variation_id:z.uuid(),warehouse_id:z.uuid(),sku:z.string(),size:z.string(),warehouse:z.string(),quantity:z.number(),reserved:z.number(),revision:z.number(),status:z.string(),reason:z.string(),expected:z.number().nullable(),date:z.string()}))}).parse(result);
});
