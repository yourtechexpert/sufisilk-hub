import {createFileRoute,getRouteApi} from "@tanstack/react-router";
import {ManufacturingMaterialsPage} from "@/components/hub/ManufacturingMaterialsPage";
import {AccessGate} from "@/components/hub/AccessGate";
import {recordSearch} from "@/lib/core-records";
import {pageHead} from "@/lib/page-head";
export const Route=createFileRoute("/_hub/manufacturing/fragrance-oils")({validateSearch:recordSearch,head:()=>pageHead("Fragrance oils","Private SUFISILK fragrance oils records and authoritative manufacturing connections."),component:Page});
function Page(){const route=getRouteApi("/_hub/manufacturing/fragrance-oils");const {q,page}=route.useSearch();const navigate=route.useNavigate();return <AccessGate permission="inventory.view"><ManufacturingMaterialsPage kind="oil" q={q} page={page} onSearch={(q,page)=>void navigate({search:{q,page},replace:true})}/></AccessGate>;}
