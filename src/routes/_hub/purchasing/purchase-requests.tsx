import {createFileRoute,getRouteApi} from "@tanstack/react-router";
import {WorkRecordsPage} from "@/components/hub/WorkRecordsPage";
import {workSearch,workConfig} from "@/lib/work-records";
import {pageHead} from "@/lib/page-head";
export const Route=createFileRoute("/_hub/purchasing/purchase-requests")({validateSearch:workSearch,head:()=>pageHead(workConfig.purchase_request.title,workConfig.purchase_request.description),component:Records});
function Records(){const route=getRouteApi("/_hub/purchasing/purchase-requests");const {q,status,page}=route.useSearch();const navigate=route.useNavigate();return <WorkRecordsPage kind="purchase_request" q={q} status={status} page={page} onSearch={(q,status,page)=>void navigate({search:{q,status,page},replace:true})}/>;}
