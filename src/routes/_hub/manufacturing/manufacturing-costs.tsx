import {createFileRoute,getRouteApi} from "@tanstack/react-router";
import {ManufacturingCostsPage} from "@/components/hub/ManufacturingCostsPage";
import {AccessGate} from "@/components/hub/AccessGate";
import {recordSearch} from "@/lib/core-records";
import {pageHead} from "@/lib/page-head";
export const Route=createFileRoute("/_hub/manufacturing/manufacturing-costs")({validateSearch:recordSearch,head:()=>pageHead("Manufacturing costs","Private SUFISILK manufacturing costs records and authoritative manufacturing connections."),component:Page});
function Page(){const route=getRouteApi("/_hub/manufacturing/manufacturing-costs");const {q,page}=route.useSearch();const navigate=route.useNavigate();return <AccessGate permission="manufacturing.costs.view"><ManufacturingCostsPage  q={q} page={page} onSearch={(q,page)=>void navigate({search:{q,page},replace:true})}/></AccessGate>;}
