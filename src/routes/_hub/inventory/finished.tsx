import {createFileRoute,getRouteApi} from "@tanstack/react-router";
import {FinishedInventoryPage} from "@/components/hub/FinishedInventoryPage";
import {pageHead} from "@/lib/page-head";
import {recordSearch} from "@/lib/core-records";
export const Route=createFileRoute("/_hub/inventory/finished")({validateSearch:(s)=>({...recordSearch(s),view:typeof s["view"]==="string"?s["view"]:"balances"}),head:()=>pageHead("Finished stock","Private SUFISILK quality-approved finished stock and reservations."),component:Stock});
function Stock(){const route=getRouteApi("/_hub/inventory/finished");const {q,page,view}=route.useSearch();const navigate=route.useNavigate();return <FinishedInventoryPage q={q} page={page} view={view} onSearch={(q,page,view)=>void navigate({search:{q,page,view},replace:true})}/>;}
