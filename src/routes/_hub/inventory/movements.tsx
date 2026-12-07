import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { OperationsPage } from "@/components/hub/OperationsPage";
import { pageHead } from "@/lib/page-head";
import { recordSearch } from "@/lib/core-records";
export const Route = createFileRoute("/_hub/inventory/movements")({validateSearch:recordSearch,head:()=>pageHead("Stock movements","Private SUFISILK stock movements."),component:Operations});
function Operations(){const route=getRouteApi("/_hub/inventory/movements");const {q,page}=route.useSearch();const navigate=route.useNavigate();return <OperationsPage kind="movements" q={q} page={page} onSearch={(q,page)=>void navigate({search:{q,page},replace:true})}/>;}
