import {createFileRoute,getRouteApi} from "@tanstack/react-router";
import {WorkflowPage} from "@/components/hub/WorkflowPage";
import {pageHead} from "@/lib/page-head";
import {recordSearch} from "@/lib/core-records";
export const Route=createFileRoute("/_hub/manufacturing/formulations")({validateSearch:recordSearch,head:()=>pageHead("Product formulations","Private SUFISILK product formulations."),component:Workflow});
function Workflow(){const route=getRouteApi("/_hub/manufacturing/formulations");const {q,page}=route.useSearch();const navigate=route.useNavigate();return <WorkflowPage kind="formulations" q={q} page={page} onSearch={(q,page)=>void navigate({search:{q,page},replace:true})}/>;}
