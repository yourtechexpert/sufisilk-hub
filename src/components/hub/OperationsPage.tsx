import {useState} from "react";
import {useQuery,useMutation,useQueryClient} from "@tanstack/react-query";
import {useServerFn} from "@tanstack/react-start";
import {Boxes} from "lucide-react";
import {toast} from "sonner";
import {Input} from "@/components/ui/input";
import {Textarea} from "@/components/ui/textarea";
import {Button} from "@/components/ui/button";
import {Label} from "@/components/ui/label";
import {Skeleton} from "@/components/ui/skeleton";
import {DataTable} from "./DataTable";
import {PageHeader,EmptyState} from "./States";
import {UnsavedChangesDialog} from "./UnsavedChangesDialog";
import {ReferenceSelect} from "./ReferenceSelect";
import {listOperations,purchaseAction,stockAction} from "@/lib/operations.functions";
import {purchaseActionSchema,stockActionSchema,purchaseTotal,type OperationRow} from "@/lib/operations";
import {inrToMinorUnits,formatInr} from "@/lib/money";
import {can} from "@/lib/permissions";
import {useAuth} from "@/lib/auth";
import {useDebounced} from "@/hooks/use-debounced";
type LineForm={material_id:string;quantity:string;price:string};
export function OperationsPage({kind,q,page,onSearch}:{kind:"purchases"|"balances"|"movements"|"finished";q:string;page:number;onSearch:(q:string,page:number)=>void}){
 const {staff,configured}=useAuth();const qc=useQueryClient();const fn=useServerFn(listOperations);const buy=useServerFn(purchaseAction);const move=useServerFn(stockAction);const term=useDebounced(q.slice(0,100));
 const [lotCode,setLotCode]=useState("");const [expiryDate,setExpiryDate]=useState("");const [lotId,setLotId]=useState("");const [mode,setMode]=useState<"create"|"receive"|"adjust"|"transfer"|null>(null);const [selected,setSelected]=useState<OperationRow|null>(null);const [key,setKey]=useState("");const [error,setError]=useState("");const [supplier,setSupplier]=useState("");const [warehouse,setWarehouse]=useState("");const [dest,setDest]=useState("");const [material,setMaterial]=useState("");const [quantity,setQuantity]=useState("");const [notes,setNotes]=useState("");const [lines,setLines]=useState<LineForm[]>([{material_id:"",quantity:"",price:""}]);
 const view=can(staff,kind==="purchases"?"suppliers.view":"inventory.view");const manage=can(staff,kind==="purchases"?"suppliers.manage":"inventory.manage");const adjust=can(staff,"inventory.adjust");
 const list=useQuery({queryKey:["operations",staff?.user_id,kind,term,page],enabled:configured&&view,queryFn:()=>fn({data:{kind,q:term,page}})});
 function refresh(){setMode(null);setError("");toast.success("Operation saved");void qc.invalidateQueries({queryKey:["operations"]});void qc.invalidateQueries({queryKey:["audit_logs"]});void qc.invalidateQueries({queryKey:["business-summary"]});}
 const purchase=useMutation({mutationFn:buy,onSuccess:refresh,onError:e=>setError(e.message)});const stock=useMutation({mutationFn:move,onSuccess:refresh,onError:e=>setError(e.message)});const pending=purchase.isPending||stock.isPending;
 function open(next:typeof mode,row?:OperationRow){setLotCode("");setExpiryDate("");setLotId("");setMode(next);setSelected(row??null);setKey(crypto.randomUUID());setError("");setSupplier("");setWarehouse("");setDest("");setMaterial("");setQuantity("");setNotes("");setLines([{material_id:"",quantity:"",price:""}]);}
 function submit(){try{
  if(mode==="create"){
   const parsed=purchaseActionSchema.safeParse({action:"create",operation_key:key,supplier_id:supplier,warehouse_id:warehouse,notes,lines:lines.map(l=>({material_id:l.material_id,quantity:l.quantity,unit_price_minor:inrToMinorUnits(l.price)}))});
   if(!parsed.success){setError(parsed.error.issues[0]?.message??"Check purchase details");return;}purchase.mutate({data:parsed.data});
  }else if(mode==="receive"&&selected){
   const parsed=purchaseActionSchema.safeParse({action:"receive",id:selected.id,revision:selected.revision,operation_key:key,material_id:material,quantity,lot_code:lotCode,expiry_date:expiryDate});if(!parsed.success){setError(parsed.error.issues[0]?.message??"Check receipt details");return;}purchase.mutate({data:parsed.data});
  }else if(mode==="adjust"||mode==="transfer"){
   const parsed=stockActionSchema.safeParse({kind:mode,material_id:material,warehouse_id:warehouse,destination_id:dest,quantity,reason:notes,lot_id:lotId,operation_key:key});if(!parsed.success){setError(parsed.error.issues[0]?.message??"Check movement details");return;}stock.mutate({data:parsed.data});
  }
 }catch(e){setError(e instanceof Error?e.message:"Check operation details");}
 }
 const title=kind==="finished"?"Finished stock":kind==="purchases"?"Purchase orders":kind==="balances"?"Stock overview":"Stock movements";
 return <>
 <PageHeader title={title} description={kind==="finished"?"Quality-approved production by warehouse. Available units exclude order reservations. Dispatch reduces stock; reservations cannot oversell it.":kind==="purchases"?"Draft → approval → partial or full receipt. Receipts update raw material stock once, in the material’s stock unit. Supplier invoices, payments and returns are recorded separately in Purchasing reconciliation.":"Raw materials by warehouse in their recorded stock units. Transfers preserve total stock; adjustments cannot make stock negative. Finished stock is listed separately; opt-in supplier lots and physical counts are managed in Material lots and counts."} actions={kind==="finished"?null:<div className="flex flex-wrap gap-2">{kind==="purchases"?<Button disabled={!manage||mode!==null} onClick={()=>open("create")}>New purchase order</Button>:<><Button disabled={!adjust||mode!==null} onClick={()=>open("adjust")}>Stock adjustment</Button><Button variant="outline" disabled={!manage||mode!==null} onClick={()=>open("transfer")}>Transfer stock</Button></>}</div>}/>
 <UnsavedChangesDialog dirty={mode!==null} description="Unsaved operation details will be lost. Saved movements are unaffected."/>
 {error&&<p role="alert" className="text-sm text-destructive">{error}</p>}
 {mode&&<form className="space-y-4 rounded-lg border bg-card p-4" onSubmit={e=>{e.preventDefault();submit();}}>
 <h2 className="font-semibold">{mode==="create"?"New purchase order":mode==="receive"?`Receive ${selected?.name}`:mode==="adjust"?"Stock adjustment":"Transfer stock"}</h2>
 <fieldset disabled={pending} className="space-y-4">
 {mode==="create"?<>
 <div className="grid gap-4 sm:grid-cols-2"><div><Label htmlFor="purchase-supplier">Supplier</Label><ReferenceSelect id="purchase-supplier" kind="suppliers" value={supplier} onChange={setSupplier}/></div><div><Label htmlFor="purchase-warehouse">Receiving warehouse</Label><ReferenceSelect id="purchase-warehouse" kind="warehouses" value={warehouse} onChange={setWarehouse}/></div></div>
 {lines.map((line,i)=><div key={i} className="grid gap-3 rounded-md border p-3 sm:grid-cols-3"><div><Label htmlFor={`line-material-${i}`}>Material {i+1}</Label><ReferenceSelect id={`line-material-${i}`} kind="materials" value={line.material_id} onChange={value=>setLines(v=>v.map((l,j)=>i===j?{...l,material_id:value}:l))}/></div><div><Label htmlFor={`line-quantity-${i}`}>Quantity (stock unit)</Label><Input id={`line-quantity-${i}`} value={line.quantity} onChange={e=>setLines(v=>v.map((l,j)=>i===j?{...l,quantity:e.target.value}:l))}/></div><div><Label htmlFor={`line-price-${i}`}>Price per stock unit (INR)</Label><Input id={`line-price-${i}`} value={line.price} onChange={e=>setLines(v=>v.map((l,j)=>i===j?{...l,price:e.target.value}:l))}/></div><Button type="button" variant="outline" disabled={lines.length===1} onClick={()=>setLines(v=>v.filter((_,j)=>i!==j))}>Remove line {i+1}</Button></div>)}
 <Button type="button" variant="outline" disabled={lines.length>=50} onClick={()=>setLines(v=>[...v,{material_id:"",quantity:"",price:""}])}>Add material line</Button>
 </>:<>
 {mode==="receive"?<div><Label htmlFor="receipt-material">Ordered material</Label><select id="receipt-material" className="h-9 w-full rounded-md border bg-background px-3" value={material} onChange={e=>setMaterial(e.target.value)}><option value="">Choose ordered material</option>{selected?.lines.map(l=><option key={l.material_id} value={l.material_id}>{l.material_id} · ordered {l.quantity}, received {l.received}</option>)}</select></div>:<div className="grid gap-4 sm:grid-cols-2"><div><Label htmlFor="stock-material">Material</Label><ReferenceSelect id="stock-material" kind="materials" value={material} onChange={setMaterial}/></div><div><Label htmlFor="stock-warehouse">Source warehouse</Label><ReferenceSelect id="stock-warehouse" kind="warehouses" value={warehouse} onChange={setWarehouse}/></div>{mode==="transfer"&&<div><Label htmlFor="stock-destination">Destination warehouse</Label><ReferenceSelect id="stock-destination" kind="warehouses" value={dest} onChange={setDest}/></div>}</div>}
 <div><Label htmlFor="operation-quantity">{mode==="adjust"?"Quantity change (+ add, − remove)":"Quantity (material stock unit)"}</Label><Input id="operation-quantity" value={quantity} onChange={e=>setQuantity(e.target.value)}/></div>
 </>}
 {mode==="receive"&&<div className="grid gap-3 sm:grid-cols-2"><div><Label htmlFor="receipt-lot-code">Supplier lot code (required for tracked materials)</Label><Input id="receipt-lot-code" value={lotCode} onChange={e=>setLotCode(e.target.value)}/></div><div><Label htmlFor="receipt-expiry">Supplier lot expiry (optional)</Label><Input id="receipt-expiry" type="date" value={expiryDate} onChange={e=>setExpiryDate(e.target.value)}/></div><p className="text-sm text-muted-foreground">Tracked receipts start in quarantine. Release inspected lots from Material lots and counts before production.</p></div>}{mode==="adjust"&&<div><Label htmlFor="adjust-lot-id">Lot record ID (required for tracked stock additions; optional for removals)</Label><Input id="adjust-lot-id" value={lotId} onChange={e=>setLotId(e.target.value)}/></div>}{mode!=="receive"&&<div><Label htmlFor="operation-notes">{mode==="create"?"Notes":"Reason (required)"}</Label><Textarea id="operation-notes" value={notes} onChange={e=>setNotes(e.target.value)}/></div>}
 <div className="flex gap-2"><Button>{pending?"Saving…":"Save operation"}</Button><Button type="button" variant="outline" onClick={()=>{if(window.confirm("Discard this unsaved operation?"))setMode(null);}}>Cancel</Button></div>
 </fieldset></form>}
 <Input aria-label={`Search ${title.toLowerCase()}`} placeholder={kind==="purchases"?"Search purchase notes":"Search material name or SKU"} value={q} onChange={e=>onSearch(e.target.value,0)}/>
 {!configured||!view?<EmptyState icon={Boxes} title="Authorized staff access required"/>:list.isPending?<Skeleton className="h-40"/>:list.isError?<EmptyState icon={Boxes} title="Operations could not be loaded" action={<Button onClick={()=>void list.refetch()}>Try again</Button>}/>:<DataTable rows={list.data?.rows??[]} rowKey={r=>r.id} total={list.data?.total??0} page={page} pageSize={25} onPageChange={p=>onSearch(q,p)} columns={[
 {key:"name",label:kind==="purchases"?"Purchase order":"Material",render:r=>r.name},{key:"warehouse",label:"Warehouse",render:r=>r.warehouse},{key:"status",label:kind==="purchases"?"Status":"Reason",render:r=>r.status},
 ...(kind==="purchases"?[{key:"total",label:"Total (before tax)",render:(r:OperationRow)=>formatInr(purchaseTotal(r.lines))},{key:"actions",label:"Actions",render:(r:OperationRow)=><div className="flex flex-wrap gap-2">{r.status==="draft"&&<Button size="sm" disabled={!manage||pending||mode!==null} onClick={()=>{if(window.confirm(`Approve ${r.name}?`))purchase.mutate({data:{action:"approve",id:r.id,revision:r.revision}});}}>Approve {r.name}</Button>}{(r.status==="approved"||r.status==="partial")&&<Button size="sm" disabled={!manage||pending||mode!==null} onClick={()=>open("receive",r)}>Receive {r.name}</Button>}{(r.status==="draft"||r.status==="approved")&&<Button variant="outline" size="sm" disabled={!manage||pending||mode!==null} onClick={()=>{if(window.confirm(`Cancel ${r.name}?`))purchase.mutate({data:{action:"cancel",id:r.id,revision:r.revision}});}}>Cancel {r.name}</Button>}</div>}]:[{key:"quantity",label:"Quantity",render:(r:OperationRow)=>`${r.quantity} ${r.unit}`}])
 ]}/>}
 </>;
}
