import {createFileRoute,getRouteApi} from "@tanstack/react-router";
import {AutomationPage} from "@/components/hub/AutomationPage";
import {recordSearch} from "@/lib/core-records";
import {pageHead} from "@/lib/page-head";
export const Route=createFileRoute("/_hub/admin/automation")({validateSearch:recordSearch,head:()=>pageHead("Automation Centre","Private SUFISILK durable jobs and actual execution history."),component:Automation});
function Automation(){const route=getRouteApi("/_hub/admin/automation");const {page}=route.useSearch();const navigate=route.useNavigate();return <AutomationPage page={page} onPage={page=>void navigate({search:{q:"",page},replace:true})}/>;}
