import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { connectedReportInput,connectedReportResult } from "./connected-reports";
export const getConnectedReport=createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).inputValidator(v=>connectedReportInput.parse(v)).handler(async({context,data})=>{
 const {data:result,error}=await context.supabase.rpc("connected_report",{p:data});if(error)throw new Error("Report unavailable. Check report and domain access.");return connectedReportResult.parse(result);
});
export const auditConnectedReportExport=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator(v=>connectedReportInput.parse(v)).handler(async({context,data})=>{
 const {error}=await context.supabase.rpc("record_report_export",{p:data});if(error)throw new Error("Report export not authorized.");return {ok:true};
});
