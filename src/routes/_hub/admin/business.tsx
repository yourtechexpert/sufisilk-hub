import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { recordSearch } from "@/lib/core-records";
import { pageHead } from "@/lib/page-head";
import { BusinessProfilePage } from "@/components/hub/BusinessProfilePage";
export const Route=createFileRoute("/_hub/admin/business")({validateSearch:recordSearch,head:()=>pageHead("Official business and GST","Private authoritative SUFISILK legal, GST and compliance settings."),component:Business});
function Business(){const route=getRouteApi("/_hub/admin/business");const {page}=route.useSearch();const navigate=route.useNavigate();return <BusinessProfilePage page={page} onPage={p=>void navigate({search:{q:"",page:p},replace:true})}/>;}
