import {createFileRoute,getRouteApi} from "@tanstack/react-router";
import {ConnectedReportsPage} from "@/components/hub/ConnectedReportsPage";
import {connectedReportSearch,connectedReportTitles} from "@/lib/connected-reports";
import {pageHead} from "@/lib/page-head";
export const Route=createFileRoute("/_hub/reports/channels")({validateSearch:connectedReportSearch,head:()=>pageHead(connectedReportTitles.channels,"Private SUFISILK connected recorded business reports."),component:Page});
function Page(){const route=getRouteApi("/_hub/reports/channels");const {from,to,page}=route.useSearch();const navigate=route.useNavigate();return <ConnectedReportsPage kind="channels" from={from} to={to} page={page} onSearch={(from,to,page)=>void navigate({search:{from,to,page},replace:true})}/>;}
