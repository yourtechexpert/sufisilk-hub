import {useState} from "react";
import {useQuery} from "@tanstack/react-query";
import {useServerFn} from "@tanstack/react-start";
import {Input} from "@/components/ui/input";
import {listReferences} from "@/lib/operations.functions";
import {useDebounced} from "@/hooks/use-debounced";
import {useAuth} from "@/lib/auth";
export function ReferenceSelect({id,kind,value,onChange,disabled=false}:{id:string;kind:"suppliers"|"materials"|"warehouses"|"products"|"variations"|"formulations"|"customers";value:string;onChange:(value:string)=>void;disabled?:boolean}){
 const [q,setQ]=useState("");const term=useDebounced(q);const fn=useServerFn(listReferences);const {staff}=useAuth();
 const list=useQuery({queryKey:["references",staff?.user_id,kind,term],queryFn:()=>fn({data:{kind,q:term}})});
 return <div className="space-y-1"><Input aria-label={`Filter ${kind} for ${id}`} placeholder={`Filter ${kind} (up to 50 matches)`} value={q} disabled={disabled} onChange={e=>setQ(e.target.value)}/><select id={id} className="h-9 w-full rounded-md border bg-background px-3 text-sm" value={value} disabled={disabled||list.isPending} onChange={e=>onChange(e.target.value)}><option value="">Choose {kind}</option>{value && !list.data?.some(r=>r.id===value) && <option value={value}>Current selection ({value})</option>}{list.data?.map(row=><option key={row.id} value={row.id}>{row.name}</option>)}</select>{list.isError && <p role="alert" className="text-sm text-destructive">Choices could not be loaded.</p>}</div>;
}
