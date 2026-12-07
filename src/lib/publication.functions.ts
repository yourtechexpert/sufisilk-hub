import {createServerFn} from "@tanstack/react-start";
import {requireSupabaseAuth} from "@/integrations/supabase/auth-middleware";
import {publicationSchema} from "./publication";
export const publishCatalogue=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator(v=>publicationSchema.parse(v)).handler(async({context,data})=>{
 const {data:id,error}=await context.supabase.rpc("publish_catalogue",{p:data});if(error)throw new Error("Publication refused. Check permission, current revision, approved variations and permanent public images.");return {id};
});
