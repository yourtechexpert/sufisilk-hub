import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { OperationsPage } from "@/components/hub/OperationsPage";
import { pageHead } from "@/lib/page-head";
import { recordSearch } from "@/lib/core-records";
export const Route = createFileRoute("/_hub/purchasing/orders")({validateSearch:recordSearch,head:()=>pageHead("Purchase orders","Private SUFISILK purchase orders."),component:Operations});
function Operations(){const route=getRouteApi("/_hub/purchasing/orders");const {q,page}=route.useSearch();const navigate=route.useNavigate();return <OperationsPage kind="purchases" q={q} page={page} onSearch={(q,page)=>void navigate({search:{q,page},replace:true})}/>;}
