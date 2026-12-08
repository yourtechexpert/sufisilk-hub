import { useState } from "react";
import { useQuery,useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { manufacturingView,estimateManufacturing } from "@/lib/manufacturing-views.functions";
import { manufacturingEstimateInput } from "@/lib/manufacturing-views";
import { inrToMinorUnits,formatInr } from "@/lib/money";
import { useDebounced } from "@/hooks/use-debounced";
import { ReferenceSelect } from "./ReferenceSelect";
import { DataTable } from "./DataTable";
import { EmptyState,PageHeader } from "./States";
export function ManufacturingCostsPage({q,page,onSearch}:{q:string;page:number;onSearch:(q:string,page:number)=>void}){
 const {staff,configured}=useAuth();const fn=useServerFn(manufacturingView);const estimateFn=useServerFn(estimateManufacturing);const term=useDebounced(q.slice(0,100));
 const [formulation,setFormulation]=useState("");const [warehouse,setWarehouse]=useState("");const [quantity,setQuantity]=useState("1");const [extra,setExtra]=useState("0.00");const [error,setError]=useState("");
 const list=useQuery({queryKey:["manufacturing-costs",staff?.user_id,term,page],enabled:configured&&can(staff,"manufacturing.costs.view"),queryFn:()=>fn({data:{kind:"costs",q:term,page}})});
 const estimate=useMutation({mutationFn:estimateFn,onError:e=>setError(e.message)});const money=(v:number|null)=>v===null?"Unknown":formatInr(v);
 return <><PageHeader title="Manufacturing costs" description="Recorded batch consumption is valued using warehouse moving weighted-average costs. Batch cost snapshots are preserved. Estimates use current recorded values, not supplier quotes; missing values remain unknown. No weight-to-volume conversion is applied."/>
 <form className="space-y-4 rounded-lg border bg-card p-4" onSubmit={e=>{e.preventDefault();const result=manufacturingEstimateInput.safeParse({formulation_id:formulation,warehouse_id:warehouse,quantity:Number(quantity),additional_cost_minor:inrToMinorUnits(extra)});if(!result.success){setError(result.error.issues[0]?.message??"Check estimate inputs");return;}setError("");estimate.mutate({data:result.data});}}><h2 className="font-semibold">Estimate a production batch</h2><div className="grid gap-4 sm:grid-cols-2"><div><Label htmlFor="estimate-formula">Formulation</Label><ReferenceSelect id="estimate-formula" kind="formulations" value={formulation} onChange={setFormulation}/></div><div><Label htmlFor="estimate-warehouse">Warehouse</Label><ReferenceSelect id="estimate-warehouse" kind="warehouses" value={warehouse} onChange={setWarehouse}/></div><div><Label htmlFor="estimate-quantity">Planned units</Label><Input id="estimate-quantity" value={quantity} onChange={e=>setQuantity(e.target.value)}/></div><div><Label htmlFor="estimate-extra">Labour and overhead total (INR)</Label><Input id="estimate-extra" value={extra} onChange={e=>setExtra(e.target.value)}/></div></div><Button disabled={estimate.isPending}>{estimate.isPending?"Calculating…":"Calculate estimate"}</Button>{error&&<p role="alert" className="text-destructive">{error}</p>}
 {estimate.data&&<div className="space-y-2"><p>{estimate.data.formulation} · recipe revision {estimate.data.revision} · {estimate.data.quantity} units</p>{estimate.data.lines.map((l,i)=><p key={i}>{l.material}: {l.required_quantity} {l.unit} required / {l.available_quantity} available · {money(l.cost_minor)}</p>)}<p className="font-semibold">Total: {money(estimate.data.total_minor)} · per planned unit: {money(estimate.data.unit_cost_minor)}</p><p>Estimate only; no stock allocated or consumed.</p></div>}</form>
 <Input aria-label="Search batch costs" value={q} onChange={e=>onSearch(e.target.value,0)}/>
 {list.isPending?<Skeleton className="h-40"/>:list.isError?<EmptyState icon={FlaskConical} title="Costs could not be loaded" action={<Button onClick={()=>void list.refetch()}>Try again</Button>}/>:<DataTable rows={list.data?.kind==="costs"?list.data.rows:[]} rowKey={r=>r.id} total={list.data?.total??0} page={page} pageSize={25} onPageChange={p=>onSearch(q,p)} columns={[{key:"batch",label:"Batch",render:r=><div>{r.batch_code}<p>{r.sku} · {r.formulation} · {r.warehouse}</p><p>{r.status}</p></div>},{key:"output",label:"Output",render:r=><div>{r.planned_quantity} planned<p>{r.sellable_quantity} sellable</p><p>{r.status==="approved"?r.planned_quantity-r.sellable_quantity:r.status==="rejected"?r.planned_quantity:"Pending QC"} rejected</p></div>},{key:"cost",label:"Recorded cost",render:r=><div>Materials: {money(r.material_cost_minor)}<p>Labour/overheads: {money(r.additional_cost_minor)}</p><p>Total: {money(r.total_minor)}</p></div>},{key:"unit",label:"Per sellable unit",render:r=>r.unit_cost_minor===null?"Not available until QC approval":money(r.unit_cost_minor)}]}/>}
 <p className="text-sm text-muted-foreground">Partial quality rejection increases cost per accepted unit. Labour and overheads currently remain one entered total. Variable actual ingredient consumption, separate overhead allocation and finished-stock COGS valuation are still unfinished.</p></>;
}
