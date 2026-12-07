import {createFileRoute,getRouteApi} from "@tanstack/react-router";
import {WorkflowPage} from "@/components/hub/WorkflowPage";
import {pageHead} from "@/lib/page-head";
import {recordSearch} from "@/lib/core-records";
export const Route=createFileRoute("/_hub/catalog/variations")({validateSearch:recordSearch,head:()=>pageHead("Variations","Private SUFISILK variations."),component:Workflow});
function Workflow(){const route=getRouteApi("/_hub/catalog/variations");const {q,page}=route.useSearch();const navigate=route.useNavigate();return <WorkflowPage kind="variations" q={q} page={page} onSearch={(q,page)=>void navigate({search:{q,page},replace:true})}/>;}
