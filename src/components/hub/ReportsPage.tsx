import {useQuery,useMutation} from "@tanstack/react-query";
import {useServerFn} from "@tanstack/react-start";
import {BarChart3} from "lucide-react";
import {toast} from "sonner";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {Skeleton} from "@/components/ui/skeleton";
import {PageHeader,EmptyState} from "./States";
import {DataTable} from "./DataTable";
import {REPORT_KINDS,reportSchema,type ReportKind} from "@/lib/reports";
import {getReport,auditReportExport} from "@/lib/reports.functions";
import {createCsv,downloadText} from "@/lib/import-export";
import {useAuth} from "@/lib/auth";
import {can} from "@/lib/permissions";
export function ReportsPage({kind,from,to,page,onChange}:{kind:ReportKind;from:string;to:string;page:number;onChange:(kind:ReportKind,from:string,to:string,page:number)=>void}){
 const {staff,configured}=useAuth();const fn=useServerFn(getReport);const audit=useServerFn(auditReportExport);const input={kind,from,to,page};const valid=reportSchema.safeParse(input);
 const list=useQuery({queryKey:["reports",staff?.user_id,kind,from,to,page],enabled:configured&&can(staff,"reports.view")&&valid.success,queryFn:()=>fn({data:input})});
 const exportMutation=useMutation({mutationFn:audit,onError:()=>toast.error("Export could not be authorized"),onSuccess:()=>toast.success("Export prepared. Select Download prepared CSV.")});
 const data=list.data;
 return <><PageHeader title="Business reports" description="Permission-filtered records, bounded to 25 rows per page. Date filters use India time and the record creation date. Monetary columns are exact paise, not rupees. Export only the displayed page; these are operational records, not a complete financial statement."/>
 <div className="grid gap-4 sm:grid-cols-3"><div><Label htmlFor="report-kind">Report</Label><select id="report-kind" className="h-9 w-full rounded-md border bg-background px-3" value={kind} onChange={e=>{exportMutation.reset();onChange(e.target.value as ReportKind,from,to,0);}}>{REPORT_KINDS.map(k=><option key={k}>{k}</option>)}</select></div><div><Label htmlFor="report-from">From date</Label><Input id="report-from" type="date" value={from} onChange={e=>{exportMutation.reset();onChange(kind,e.target.value,to,0);}}/></div><div><Label htmlFor="report-to">To date (inclusive)</Label><Input id="report-to" type="date" value={to} onChange={e=>{exportMutation.reset();onChange(kind,from,e.target.value,0);}}/></div></div>
 {!valid.success?<p role="alert" className="text-sm text-destructive">{valid.error.issues[0]?.message}</p>:list.isPending?<Skeleton className="h-40"/>:list.isError?<EmptyState icon={BarChart3} title="Report unavailable or access restricted" action={<Button onClick={()=>void list.refetch()}>Try again</Button>}/>:<><div className="flex flex-wrap gap-2"><Button variant="outline" disabled={!data?.rows.length||exportMutation.isPending} onClick={()=>exportMutation.mutate({data:input})}>Prepare this page’s CSV</Button>{exportMutation.isSuccess&&JSON.stringify(exportMutation.variables?.data)===JSON.stringify(input)&&<Button onClick={()=>{if(data)downloadText(`sufisilk-${kind}-page-${page+1}.csv`,createCsv(data.columns,data.rows.map(r=>r.values)));}}>Download prepared CSV</Button>}</div><DataTable<{id:string;values:string[]}> rows={data?.rows??[]} rowKey={r=>r.id} total={data?.total??0} page={page} pageSize={25} onPageChange={p=>{exportMutation.reset();onChange(kind,from,to,p);}} columns={data?.columns.map((name,i)=>({key:name,label:name.replace(/_/g," "),render:r=>r.values[i]??""}))??[]}/></>}
 </>;
}
