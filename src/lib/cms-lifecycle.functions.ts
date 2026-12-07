import {createServerFn} from "@tanstack/react-start";
import {z} from "zod";
import {requireSupabaseAuth} from "@/integrations/supabase/auth-middleware";
const base={id:z.uuid(),revision:z.number().int().positive()};
export const cmsActionInput=z.discriminatedUnion("action",[
 z.object({...base,action:z.enum(["submit","publish","withdraw","draft"])}),
 z.object({...base,action:z.literal("approve"),approval_reference:z.string().trim().min(1).max(2000)}),
 z.object({...base,action:z.literal("schedule"),publish_at:z.iso.datetime({offset:true})}),
 z.object({...base,action:z.literal("configure"),content_type:z.enum(["page","homepage","banner","navigation","footer","journal","faq","policy","announcement","seo","brand"]),visible:z.boolean(),sort_order:z.number().int().min(0).max(10000)}),
 z.object({...base,action:z.literal("restore"),source_revision:z.number().int().positive()}),
]);
export const cmsLifecycleAction=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator(v=>cmsActionInput.parse(v)).handler(async({context,data})=>{
 const {data:id,error}=await context.supabase.rpc("cms_action",{p:data});if(error)throw new Error("Content action refused. Check permission, state, review reference, future schedule and latest revision.");return {id};
});
export const cmsVersionHistory=createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).inputValidator(v=>z.object({id:z.uuid(),page:z.number().int().min(0).max(10000)}).parse(v)).handler(async({context,data})=>{
 const {data:rows,count,error}=await context.supabase.from("cms_revisions").select("id,revision,snapshot,created_at",{count:"exact"}).eq("entry_id",data.id).order("revision",{ascending:false}).range(data.page*25,data.page*25+24);if(error)throw new Error("Content history could not be loaded");return {rows:z.array(z.object({id:z.uuid(),revision:z.number(),snapshot:z.object({title:z.string(),body:z.string(),status:z.string()}),created_at:z.string()})).parse(rows??[]),total:count??0};
});
