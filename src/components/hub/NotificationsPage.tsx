import {useQuery,useMutation,useQueryClient} from "@tanstack/react-query";
import {useServerFn} from "@tanstack/react-start";
import {Link} from "@tanstack/react-router";
import {Bell} from "lucide-react";
import {toast} from "sonner";
import {Button} from "@/components/ui/button";
import {Skeleton} from "@/components/ui/skeleton";
import {DataTable} from "./DataTable";
import {PageHeader,EmptyState} from "./States";
import {useAuth} from "@/lib/auth";
import {listNotifications,markNotificationRead} from "@/lib/overview.functions";
export function NotificationsPage({page,onPage}:{page:number;onPage:(page:number)=>void}){
 const {staff,configured}=useAuth();const qc=useQueryClient();const fn=useServerFn(listNotifications);const mark=useServerFn(markNotificationRead);
 const list=useQuery({queryKey:["notifications",staff?.user_id,page],enabled:configured&&staff?.status==="active",queryFn:()=>fn({data:{page}})});
 const mutation=useMutation({mutationFn:mark,onSuccess:()=>{void qc.invalidateQueries({queryKey:["notifications"]});void qc.invalidateQueries({queryKey:["business-summary"]});},onError:()=>toast.error("Read status could not be saved")});
 return <><PageHeader title="Notifications" description="Saved purchase approvals, manual order confirmations and production quality reviews visible to your authorized role. Marking a notice read does not complete its business action."/>{list.isPending?<Skeleton className="h-40"/>:list.isError?<EmptyState icon={Bell} title="Notifications could not be loaded" action={<Button onClick={()=>void list.refetch()}>Try again</Button>}/>:<DataTable rows={list.data?.rows??[]} rowKey={r=>r.id} total={list.data?.total??0} page={page} pageSize={25} onPageChange={onPage} columns={[{key:"title",label:"Notification",render:r=>r.title},{key:"date",label:"Created",render:r=>new Date(r.created_at).toLocaleString("en-IN")},{key:"read",label:"Status",render:r=>r.read?"Read":"Unread"},{key:"actions",label:"Actions",render:r=><div className="flex gap-2">{r.entity==="purchase_orders"?<Link to="/purchasing/orders" search={{q:"",page:0}} className="text-primary underline">Open purchases</Link>:r.entity==="orders"?<Link to="/sales/orders" search={{q:"",page:0}} className="text-primary underline">Open orders</Link>:<Link to="/manufacturing/batches" search={{q:"",page:0}} className="text-primary underline">Open production</Link>}{!r.read&&<Button variant="outline" size="sm" disabled={mutation.isPending} onClick={()=>mutation.mutate({data:{id:r.id}})}>Mark read</Button>}</div>} ]}/>}</>;
}
