import {createFileRoute,getRouteApi} from "@tanstack/react-router";
import {WorkRecordsPage} from "@/components/hub/WorkRecordsPage";
import {workSearch,workConfig} from "@/lib/work-records";
import {pageHead} from "@/lib/page-head";
export const Route=createFileRoute("/_hub/marketing/email")({validateSearch:workSearch,head:()=>pageHead(workConfig.email_template.title,workConfig.email_template.description),component:Records});
function Records(){const route=getRouteApi("/_hub/marketing/email");const {q,status,page}=route.useSearch();const navigate=route.useNavigate();return <WorkRecordsPage kind="email_template" q={q} status={status} page={page} onSearch={(q,status,page)=>void navigate({search:{q,status,page},replace:true})}/>;}
