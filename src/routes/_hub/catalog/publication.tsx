import {createFileRoute,getRouteApi} from "@tanstack/react-router";
import {PublicationPage} from "@/components/hub/PublicationPage";
import {pageHead} from "@/lib/page-head";
import {recordSearch} from "@/lib/core-records";
export const Route=createFileRoute("/_hub/catalog/publication")({validateSearch:recordSearch,head:()=>pageHead("Publication controls","Private SUFISILK reviewed public catalogue publication."),component:Publication});
function Publication(){const route=getRouteApi("/_hub/catalog/publication");const {q,page}=route.useSearch();const navigate=route.useNavigate();return <PublicationPage q={q} page={page} onSearch={(q,page)=>void navigate({search:{q,page},replace:true})}/>;}
