import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { workInput, workListInput, workPermissions, workKind } from "./work-records";
import { searchTerm } from "./query-filters";
const rowSchema=z.object({id:z.uuid(),kind:workKind,name:z.string(),status:z.string(),revision:z.number().int(),details:z.record(z.string(),z.union([z.string(),z.number()])),updated_at:z.string()});
export const listWorkRecords=createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).inputValidator(v=>workListInput.parse(v)).handler(async({context,data})=>{
 const {data:allowed,error:denied}=await context.supabase.rpc("has_permission",{p_permission:workPermissions[data.kind]});if(denied||!allowed)throw new Error("Not authorized");
 let query=context.supabase.from("work_records").select("id,kind,name,status,revision,details,updated_at",{count:"exact"}).eq("kind",data.kind);
 const term=searchTerm(data.q);if(term)query=query.ilike("name",`%${term}%`);if(data.status)query=query.eq("status",data.status);
 const {data:rows,error,count}=await query.order("updated_at",{ascending:false}).order("id").range(data.page*25,data.page*25+24);if(error)throw new Error("Records could not be loaded");return {rows:z.array(rowSchema).parse(rows??[]),total:count??0};
});
export const saveWorkRecord=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator(v=>workInput.parse(v)).handler(async({context,data})=>{
 const {data:id,error}=await context.supabase.rpc("save_work_record",{p:data});if(error)throw new Error("Save refused. Check related records, required review and the latest revision.");return {id};
});
export const workHistory=createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).inputValidator(v=>z.object({id:z.uuid(),page:z.number().int().min(0).max(10000)}).parse(v)).handler(async({context,data})=>{
 const {data:rows,error,count}=await context.supabase.from("work_record_revisions").select("id,revision,snapshot,created_at",{count:"exact"}).eq("record_id",data.id).order("revision",{ascending:false}).range(data.page*25,data.page*25+24);if(error)throw new Error("History could not be loaded");return {rows:z.array(z.object({id:z.uuid(),revision:z.number().int(),snapshot:rowSchema,created_at:z.string()})).parse(rows??[]),total:count??0};
});
