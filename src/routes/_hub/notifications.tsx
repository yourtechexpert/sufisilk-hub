import {pageHead} from "@/lib/page-head";
import {createFileRoute,getRouteApi} from "@tanstack/react-router";
import {NotificationsPage} from "@/components/hub/NotificationsPage";
import {recordSearch} from "@/lib/core-records";
export const Route=createFileRoute("/_hub/notifications")({validateSearch:recordSearch,head:()=>pageHead("Notifications","Private SUFISILK saved internal approval alerts."),component:Notifications});
function Notifications(){const route=getRouteApi("/_hub/notifications");const {page}=route.useSearch();const navigate=route.useNavigate();return <NotificationsPage page={page} onPage={page=>void navigate({search:{q:"",page},replace:true})}/>;}
