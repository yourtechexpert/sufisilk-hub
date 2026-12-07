import {createFileRoute,getRouteApi} from "@tanstack/react-router";
import {WorkflowPage} from "@/components/hub/WorkflowPage";
import {pageHead} from "@/lib/page-head";
import {recordSearch} from "@/lib/core-records";
export const Route=createFileRoute("/_hub/manufacturing/batches")({validateSearch:recordSearch,head:()=>pageHead("Production batches","Private SUFISILK production batches."),component:Workflow});
function Workflow(){const route=getRouteApi("/_hub/manufacturing/batches");const {q,page}=route.useSearch();const navigate=route.useNavigate();return <WorkflowPage kind="production" q={q} page={page} onSearch={(q,page)=>void navigate({search:{q,page},replace:true})}/>;}
