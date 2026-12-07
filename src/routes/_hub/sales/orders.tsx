import {createFileRoute,getRouteApi} from "@tanstack/react-router";
import {OrdersPage} from "@/components/hub/OrdersPage";
import {pageHead} from "@/lib/page-head";
import {recordSearch} from "@/lib/core-records";
export const Route=createFileRoute("/_hub/sales/orders")({validateSearch:recordSearch,head:()=>pageHead("Orders","Private SUFISILK manual orders and fulfillment."),component:Orders});
function Orders(){const route=getRouteApi("/_hub/sales/orders");const {q,page}=route.useSearch();const navigate=route.useNavigate();return <OrdersPage q={q} page={page} onSearch={(q,page)=>void navigate({search:{q,page},replace:true})}/>;}
