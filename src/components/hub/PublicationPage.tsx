import {useState} from "react";
import {useQuery,useMutation,useQueryClient} from "@tanstack/react-query";
import {useServerFn} from "@tanstack/react-start";
import {Globe} from "lucide-react";
import {toast} from "sonner";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Textarea} from "@/components/ui/textarea";
import {Label} from "@/components/ui/label";
import {Skeleton} from "@/components/ui/skeleton";
import {PageHeader,EmptyState} from "./States";
import {DataTable} from "./DataTable";
import {UnsavedChangesDialog} from "./UnsavedChangesDialog";
import {listCoreRecords} from "@/lib/core-records.functions";
import {publishCatalogue} from "@/lib/publication.functions";
import {publicationSchema} from "@/lib/publication";
import type {CoreRow} from "@/lib/core-records";
import {useAuth} from "@/lib/auth";
import {can} from "@/lib/permissions";
import {useDebounced} from "@/hooks/use-debounced";
export function PublicationPage({q,page,onSearch}:{q:string;page:number;onSearch:(q:string,page:number)=>void}){
 const {staff,configured}=useAuth();const qc=useQueryClient();const fn=useServerFn(listCoreRecords);const publish=useServerFn(publishCatalogue);const term=useDebounced(q.slice(0,100));const [row,setRow]=useState<CoreRow|null>(null);const [images,setImages]=useState("");const [error,setError]=useState("");
 const list=useQuery({queryKey:["core","products",staff?.user_id,term,page],enabled:configured&&can(staff,"catalog.view"),queryFn:()=>fn({data:{kind:"products",q:term,page}})});
 const mutation=useMutation({mutationFn:publish,onSuccess:()=>{setRow(null);setError("");toast.success("Catalogue visibility updated");void qc.invalidateQueries({queryKey:["core","products"]});void qc.invalidateQueries({queryKey:["business-summary"]});void qc.invalidateQueries({queryKey:["audit_logs"]});},onError:e=>setError(e.message)});
 return <><PageHeader title="Publication controls" description="Publish only approved product information to the public catalogue interface. This does not change the existing storefront. Permanent public image URLs are required; private Media Library temporary links must not be used. Public responses exclude suppliers, costs, stock quantities and staff information."/>
 <UnsavedChangesDialog dirty={row!==null} description="Unsaved publication details will be lost."/>{error&&<p role="alert" className="text-sm text-destructive">{error}</p>}
 {row&&<form className="space-y-3 rounded-lg border bg-card p-4" onSubmit={e=>{e.preventDefault();const parsed=publicationSchema.safeParse({action:"publish",id:row.id,revision:row.revision,images:images.split('\n').map(v=>v.trim()).filter(Boolean)});if(!parsed.success){setError(parsed.error.issues[0]?.message??"Check image links");return;}if(window.confirm(`Make ${row.name} visible through the public catalogue?`))mutation.mutate({data:parsed.data});}}><h2 className="font-semibold">Publish {row.name}</h2><Label htmlFor="publication-images">Permanent public image URLs, one per line</Label><Textarea id="publication-images" value={images} disabled={mutation.isPending} onChange={e=>setImages(e.target.value)}/><div className="flex gap-2"><Button disabled={mutation.isPending}>Publish catalogue record</Button><Button type="button" variant="outline" disabled={mutation.isPending} onClick={()=>setRow(null)}>Cancel</Button></div></form>}
 <Input aria-label="Search publication products" value={q} placeholder="Search products" onChange={e=>onSearch(e.target.value,0)}/>
 {list.isPending?<Skeleton className="h-40"/>:list.isError?<EmptyState icon={Globe} title="Products could not be loaded" action={<Button onClick={()=>void list.refetch()}>Try again</Button>}/>:<DataTable rows={list.data?.rows??[]} rowKey={r=>r.id} total={list.data?.total??0} page={page} pageSize={25} onPageChange={p=>onSearch(q,p)} columns={[{key:"name",label:"Product",render:r=>r.name},{key:"status",label:"Status",render:r=>r.status},{key:"actions",label:"Actions",render:r=><div className="flex gap-2"><Button size="sm" disabled={!can(staff,"catalog.publish")||mutation.isPending||row!==null||r.status==='archived'} onClick={()=>{setRow(r);setImages("");setError("");}}>Publish {r.name}</Button>{r.status==='published'&&<Button variant="outline" size="sm" disabled={!can(staff,"catalog.publish")||mutation.isPending||row!==null} onClick={()=>{if(window.confirm(`Withdraw ${r.name} from the public catalogue?`))mutation.mutate({data:{action:"withdraw",id:r.id,revision:r.revision}});}}>Withdraw {r.name}</Button>}</div>} ]}/>}</>;
}
