import {createFileRoute,getRouteApi} from "@tanstack/react-router";
import {OperationsPage} from "@/components/hub/OperationsPage";
import {pageHead} from "@/lib/page-head";
import {recordSearch} from "@/lib/core-records";
export const Route=createFileRoute("/_hub/inventory/finished")({validateSearch:recordSearch,head:()=>pageHead("Finished stock","Private SUFISILK quality-approved finished stock and reservations."),component:Stock});
function Stock(){const route=getRouteApi("/_hub/inventory/finished");const {q,page}=route.useSearch();const navigate=route.useNavigate();return <OperationsPage kind="finished" q={q} page={page} onSearch={(q,page)=>void navigate({search:{q,page},replace:true})}/>;}
