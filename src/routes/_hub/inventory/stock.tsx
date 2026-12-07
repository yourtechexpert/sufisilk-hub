import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { OperationsPage } from "@/components/hub/OperationsPage";
import { pageHead } from "@/lib/page-head";
import { recordSearch } from "@/lib/core-records";
export const Route = createFileRoute("/_hub/inventory/stock")({validateSearch:recordSearch,head:()=>pageHead("Stock overview","Private SUFISILK stock overview."),component:Operations});
function Operations(){const route=getRouteApi("/_hub/inventory/stock");const {q,page}=route.useSearch();const navigate=route.useNavigate();return <OperationsPage kind="balances" q={q} page={page} onSearch={(q,page)=>void navigate({search:{q,page},replace:true})}/>;}
