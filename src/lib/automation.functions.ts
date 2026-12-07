import {createServerFn} from "@tanstack/react-start";
import {z} from "zod";
import {requireSupabaseAuth} from "@/integrations/supabase/auth-middleware";
const input=z.discriminatedUnion("action",[z.object({action:z.enum(["pause","resume","retry"]),id:z.uuid()}),z.object({action:z.literal("run"),id:z.uuid(),operation_key:z.uuid()})]);
export const automationAction=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator(v=>input.parse(v)).handler(async({context,data})=>{const {data:id,error}=await context.supabase.rpc("automation_action",{p:data});if(error)throw new Error("Action refused. Check access, enabled state and retry limit.");return {id};});
export const listAutomation=createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).inputValidator(v=>z.object({page:z.number().int().min(0).max(10000)}).parse(v)).handler(async({context,data})=>{
 const {data:allowed,error:denied}=await context.supabase.rpc("has_permission",{p_permission:"settings.view"});if(denied||!allowed)throw new Error("Not authorized");
 const {data:jobs,error:jobError}=await context.supabase.from("automation_jobs").select("id,name,enabled,updated_at").order("name");if(jobError)throw new Error("Jobs could not be loaded");
 const {data:runs,error,count}=await context.supabase.from("automation_runs").select("id,job_id,status,attempts,affected_records,error_code,started_at,finished_at,duration_ms,created_at,error_history").order("created_at",{ascending:false}).order("id").range(data.page*25,data.page*25+24);if(error)throw new Error("Run history could not be loaded");return {jobs:jobs??[],runs:(runs??[]).map(r=>({...r,error_history:z.array(z.object({attempt:z.number(),code:z.string()})).parse(r.error_history)})),total:count??0};
});
