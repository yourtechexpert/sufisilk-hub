import {createFileRoute,getRouteApi} from "@tanstack/react-router";
import {pageHead} from "@/lib/page-head";
import {dashboardSearch} from "@/lib/dashboard";
import {useAuth} from "@/lib/auth";
import {BUSINESS} from "@/lib/business";
import {PageHeader} from "@/components/hub/States";
import {DashboardOverview} from "@/components/hub/DashboardOverview";
export const Route=createFileRoute("/_hub/dashboard")({validateSearch:dashboardSearch,head:()=>pageHead("Dashboard","Private SUFISILK business activity, current inventory and pending actions."),component:Dashboard});
function Dashboard(){const {staff}=useAuth();const route=getRouteApi("/_hub/dashboard");const search=route.useSearch();const navigate=route.useNavigate();return <><PageHeader title={staff?.full_name?`Welcome, ${staff.full_name.split(" ")[0]}`:"Dashboard"} description={`${BUSINESS.name} · ${BUSINESS.currency} · ${BUSINESS.timezone}`}/><DashboardOverview {...search} onRange={(from,to)=>void navigate({search:{from,to},replace:true})}/></>;}
