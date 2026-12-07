import {createFileRoute,getRouteApi} from "@tanstack/react-router";
import {WorkRecordsPage} from "@/components/hub/WorkRecordsPage";
import {workSearch,workConfig} from "@/lib/work-records";
import {pageHead} from "@/lib/page-head";
export const Route=createFileRoute("/_hub/channels/mappings")({validateSearch:workSearch,head:()=>pageHead(workConfig.channel_mapping.title,workConfig.channel_mapping.description),component:Records});
function Records(){const route=getRouteApi("/_hub/channels/mappings");const {q,status,page}=route.useSearch();const navigate=route.useNavigate();return <WorkRecordsPage kind="channel_mapping" q={q} status={status} page={page} onSearch={(q,status,page)=>void navigate({search:{q,status,page},replace:true})}/>;}
