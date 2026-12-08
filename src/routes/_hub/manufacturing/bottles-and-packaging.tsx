import {createFileRoute,getRouteApi} from "@tanstack/react-router";
import {ManufacturingMaterialsPage} from "@/components/hub/ManufacturingMaterialsPage";
import {AccessGate} from "@/components/hub/AccessGate";
import {recordSearch} from "@/lib/core-records";
import {pageHead} from "@/lib/page-head";
export const Route=createFileRoute("/_hub/manufacturing/bottles-and-packaging")({validateSearch:recordSearch,head:()=>pageHead("Bottles and packaging","Private SUFISILK bottles and packaging records and authoritative manufacturing connections."),component:Page});
function Page(){const route=getRouteApi("/_hub/manufacturing/bottles-and-packaging");const {q,page}=route.useSearch();const navigate=route.useNavigate();return <AccessGate permission="inventory.view"><ManufacturingMaterialsPage kind="packaging" q={q} page={page} onSearch={(q,page)=>void navigate({search:{q,page},replace:true})}/></AccessGate>;}
