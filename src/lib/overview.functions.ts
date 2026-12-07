import {createServerFn} from "@tanstack/react-start";
import {requireSupabaseAuth} from "@/integrations/supabase/auth-middleware";
import {z} from "zod";
const metric=z.number().nullable();
export const summarySchema=z.object({products:metric,orders:metric,payments_minor:z.string().nullable(),expenses_minor:z.string().nullable(),raw_stock_positions:metric,finished_units:metric,purchase_approvals:metric,quality_approvals:metric,unread_notifications:z.number()});
export const getBusinessSummary=createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const {data,error}=await context.supabase.rpc("business_summary");if(error)throw new Error("Business summary could not be loaded");return summarySchema.parse(data);
});
export const listNotifications=createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).inputValidator(v=>z.object({page:z.number().int().min(0).max(10000).default(0)}).parse(v)).handler(async({context,data})=>{
 const {data:rows,error,count}=await context.supabase.from("business_notifications").select("id,title,entity,entity_id,created_at",{count:"exact"}).order("created_at",{ascending:false}).order("id").range(data.page*25,data.page*25+24);
 if(error)throw new Error("Notifications could not be loaded");
 const {data:reads,error:readError}=await context.supabase.from("notification_reads").select("notification_id").eq("user_id",context.userId).in("notification_id",(rows??[]).map(r=>r.id));
 if(readError)throw new Error("Notification read status could not be loaded");const seen=new Set(reads?.map(r=>r.notification_id));return {total:count??0,rows:(rows??[]).map(r=>({...r,read:seen.has(r.id)}))};
});
export const markNotificationRead=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator(v=>z.object({id:z.uuid()}).parse(v)).handler(async({context,data})=>{const {error}=await context.supabase.rpc("mark_notification_read",{p_id:data.id});if(error)throw new Error("Notification could not be marked read");return {id:data.id};});
