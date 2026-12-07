import {createFileRoute,getRouteApi} from "@tanstack/react-router";
import {ReportsPage} from "@/components/hub/ReportsPage";
import {pageHead} from "@/lib/page-head";
import {reportSearch,REPORT_KINDS,type ReportKind} from "@/lib/reports";
export const Route=createFileRoute("/_hub/reports/overview")({validateSearch:reportSearch,head:()=>pageHead("Business reports","Private SUFISILK filtered operational records and page exports."),component:Reports});
function Reports(){const route=getRouteApi("/_hub/reports/overview");const search=route.useSearch();const navigate=route.useNavigate();const kind=REPORT_KINDS.includes(search.kind as ReportKind)?search.kind as ReportKind:"orders";return <ReportsPage kind={kind} from={search.from} to={search.to} page={search.page} onChange={(kind,from,to,page)=>void navigate({search:{kind,from,to,page},replace:true})}/>;}
