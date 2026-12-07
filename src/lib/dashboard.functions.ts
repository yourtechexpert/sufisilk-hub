import {createServerFn} from "@tanstack/react-start";
import {requireSupabaseAuth} from "@/integrations/supabase/auth-middleware";
import {dashboardRange,dashboardData} from "./dashboard";
export const getDashboardActivity=createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).inputValidator(v=>dashboardRange.parse(v)).handler(async({context,data})=>{
 const {data:result,error}=await context.supabase.rpc("dashboard_activity",{p_from:data.from,p_to:data.to});if(error)throw new Error("Dashboard activity could not be loaded");return dashboardData.parse(result);
});
