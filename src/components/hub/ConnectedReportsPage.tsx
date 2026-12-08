import { useQuery,useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { getConnectedReport,auditConnectedReportExport } from "@/lib/connected-reports.functions";
import { connectedReportInput,connectedReportTitles,type ConnectedReportKind } from "@/lib/connected-reports";
import { createCsv,downloadText } from "@/lib/import-export";
import { formatAggregateMinor } from "@/lib/finance-summary";
import { DataTable } from "./DataTable";
import { EmptyState,PageHeader } from "./States";
export function ConnectedReportsPage({kind,from,to,page,onSearch}:{kind:ConnectedReportKind;from:string;to:string;page:number;onSearch:(from:string,to:string,page:number)=>void}){
 const {staff,configured}=useAuth();const fn=useServerFn(getConnectedReport);const auditFn=useServerFn(auditConnectedReportExport);const input={kind,from,to,page};const valid=connectedReportInput.safeParse(input);
 const list=useQuery({queryKey:["connected-report",staff?.user_id,kind,from,to,page],enabled:configured&&can(staff,"reports.view")&&valid.success,queryFn:()=>fn({data:input})});const audit=useMutation({mutationFn:auditFn});const money=(v:string|null)=>v===null?"Not applicable":formatAggregateMinor(v);
 return <><PageHeader title={connectedReportTitles[kind]} description={kind==="inventory"?"Current authoritative warehouse quantities. Raw stock and available finished stock are distinct; date filters do not rewrite current balances.":"Connected recorded order values, quantities, receipts and outstanding balances. Dates use India time. Grouped reports exclude cancelled orders; these values are not net sales, profit, credit-adjusted receivables or provider settlements. Product values include the recorded line tax."}/>
 {kind!=="inventory"&&<div className="grid gap-4 sm:grid-cols-2"><div><Label htmlFor="connected-from">From date</Label><Input id="connected-from" type="date" value={from} onChange={e=>{audit.reset();onSearch(e.target.value,to,0);}}/></div><div><Label htmlFor="connected-to">To date (inclusive)</Label><Input id="connected-to" type="date" value={to} onChange={e=>{audit.reset();onSearch(from,e.target.value,0);}}/></div></div>}
 {!valid.success?<p role="alert" className="text-destructive">{valid.error.issues[0]?.message}</p>:list.isPending?<Skeleton className="h-40"/>:list.isError?<EmptyState icon={BarChart3} title="Report unavailable or access restricted" action={<Button onClick={()=>void list.refetch()}>Try again</Button>}/>:<><div className="flex flex-wrap gap-2"><Button variant="outline" disabled={!list.data?.rows.length||audit.isPending} onClick={()=>audit.mutate({data:input})}>Prepare this page’s CSV</Button>{audit.isSuccess&&JSON.stringify(audit.variables?.data)===JSON.stringify(input)&&<Button onClick={()=>{if(list.data)downloadText(`sufisilk-${kind}-${page+1}.csv`,createCsv(["name","context","quantity","unit","order_value_minor","paid_minor","outstanding_minor","status"],list.data.rows.map(r=>[r.name,r.context,String(r.quantity??""),r.unit,r.value_minor??"",r.paid_minor??"",r.outstanding_minor??"",r.status])));}}>Download prepared CSV</Button>}{audit.isError&&<p role="alert">{audit.error.message}</p>}</div><DataTable rows={list.data?.rows??[]} rowKey={r=>r.id} total={list.data?.total??0} page={page} pageSize={25} onPageChange={p=>{audit.reset();onSearch(from,to,p);}} columns={[{key:"name",label:"Record",render:r=><div>{r.name}<p className="text-muted-foreground">{r.context}</p></div>},{key:"quantity",label:"Quantity",render:r=>`${r.quantity??""} ${r.unit}`},{key:"value",label:"Order value",render:r=>money(r.value_minor)},{key:"paid",label:"Recorded receipts",render:r=>money(r.paid_minor)},{key:"balance",label:"Order outstanding",render:r=>money(r.outstanding_minor)},{key:"status",label:"Scope/status",render:r=>r.status}]}/></>}
 </>;
}
