import {createServerFn} from "@tanstack/react-start";
import {requireSupabaseAuth} from "@/integrations/supabase/auth-middleware";
import {gstReportInput,gstReportResult} from "./gst-report";
export const getGstPreparation=createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).inputValidator(v=>gstReportInput.parse(v)).handler(async({context,data})=>{
 const {data:result,error}=await context.supabase.rpc("gst_preparation_report",{p:data});if(error)throw new Error("GST preparation report unavailable; check finance/report permissions and date filters");return gstReportResult.parse(result);
});
export const prepareGstExport=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator(v=>gstReportInput.parse(v)).handler(async({context,data})=>{
 const {data:result,error}=await context.supabase.rpc("gst_report_export",{p:data});if(error)throw new Error("GST export unavailable");return gstReportResult.parse(result);
});
