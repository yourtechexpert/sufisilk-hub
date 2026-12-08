import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { manufacturingView } from "@/lib/manufacturing-views.functions";
import { formatInr } from "@/lib/money";
import { useDebounced } from "@/hooks/use-debounced";
import { DataTable } from "./DataTable";
import { EmptyState, PageHeader } from "./States";
export function ManufacturingMaterialsPage({kind,q,page,onSearch}:{kind:"oil"|"packaging";q:string;page:number;onSearch:(q:string,page:number)=>void}){
 const {staff,configured}=useAuth();const fn=useServerFn(manufacturingView);const term=useDebounced(q.slice(0,100));const title=kind==="oil"?"Fragrance oils":"Bottles and packaging";
 const list=useQuery({queryKey:["manufacturing-materials",staff?.user_id,kind,term,page],enabled:configured&&can(staff,"inventory.view"),queryFn:()=>fn({data:{kind,q:term,page}})});
 const rows=list.data?.kind!=="costs"?list.data?.rows??[]:[];
 return <><PageHeader title={title} description="Authoritative material records, warehouse stock, supplier references, lots and recipe connections. No duplicate stock ledger. Supplier prices are private and shown only with purchasing access. Quantities remain in each material’s recorded unit." actions={<Button asChild variant="outline"><Link to="/manufacturing/materials" search={{q:"",page:0}}>Add or edit materials</Link></Button>}/>
 <div className="flex flex-wrap gap-2"><Button asChild variant="outline"><Link to="/inventory/trace" search={{kind:"lots",q:"",page:0}}>Lot quality and counts</Link></Button><Button asChild variant="outline"><Link to="/purchasing/quotations" search={{q:"",page:0}}>Manage supplier prices</Link></Button><Button asChild variant="outline"><Link to="/purchasing/history" search={{q:"",page:0}}>Price history</Link></Button></div>
 <Input aria-label={`Search ${title.toLowerCase()}`} value={q} onChange={e=>onSearch(e.target.value,0)}/>
 {list.isPending?<Skeleton className="h-40"/>:list.isError?<EmptyState icon={FlaskConical} title="Materials could not be loaded" action={<Button onClick={()=>void list.refetch()}>Try again</Button>}/>:<DataTable rows={rows} rowKey={r=>r.id} total={list.data?.total??0} page={page} pageSize={25} onPageChange={p=>onSearch(q,p)} columns={[
 {key:"name",label:"Material",render:r=><div><strong>{r.name}</strong><p>{r.internal_code||"No internal code"}</p><p className="text-muted-foreground">{r.perfume_name??"No linked perfume"}</p><p className="whitespace-pre-wrap">{r.supplier_reference}</p></div>},
 {key:"stock",label:"Warehouse stock",render:r=><div className="space-y-2">{r.stock.length?r.stock.map(s=><p key={s.warehouse}>{s.warehouse}: {s.quantity} {r.unit}{s.value_minor!==null&&<> · {formatInr(s.value_minor)} value</>}</p>):"No stock recorded"}<p>Reorder: {r.reorder_level||"Not set"} {r.unit}</p><p className="whitespace-pre-wrap">{r.compatibility}</p></div>},
 {key:"details",label:"Traceability and purchasing",render:r=><details><summary className="cursor-pointer">View lots, prices, purchases and recipes</summary><div className="mt-3 space-y-3 text-sm"><h3 className="font-semibold">Supplier lots (latest 25)</h3>{r.lots.map((l,i)=><p key={i}>{l.lot_code} · {l.quality_status} · expiry {l.expiry_date??"not supplied"}<br/>{l.quality_notes}</p>)}{!r.lots.length&&<p>No tracked lots.</p>}<h3 className="font-semibold">Supplier quotations (latest 25)</h3>{r.quotes===null?<p>Purchasing permission required.</p>:r.quotes.map((v,i)=><p key={i}>{v.supplier} · {v.supplier_fragrance_name} · {formatInr(v.unit_price_minor)}/{r.unit} · minimum {v.minimum_quantity} · valid until {v.valid_until} · {v.active?"Active":"Retired"}</p>)}<h3 className="font-semibold">Purchase history (latest 25)</h3>{r.purchases===null?<p>Purchasing permission required.</p>:r.purchases.map((v,i)=><div key={i}><p>PO-{v.number} · {v.supplier} · {v.status}</p><pre className="max-w-72 overflow-auto whitespace-pre-wrap">{v.line}</pre></div>)}<h3 className="font-semibold">Connected formulations</h3>{r.formulations===null?<p>Manufacturing permission required.</p>:r.formulations.map((v,i)=><p key={i}>{v.name} · revision {v.revision}</p>)}</div></details>}
 ]}/>}
 <p className="text-sm text-muted-foreground">Raw materials have no separate reservation ledger yet. SDS, IFRA and allergen files must be genuine supplied documents; document association and material allocation are still unfinished.</p></>;
}
