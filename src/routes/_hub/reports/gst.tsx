import {createFileRoute,getRouteApi} from "@tanstack/react-router";
import {useQuery,useMutation} from "@tanstack/react-query";
import {useServerFn} from "@tanstack/react-start";
import {useState} from "react";
import {pageHead} from "@/lib/page-head";
import {gstReportInput,gstReportSearch} from "@/lib/gst-report";
import {getGstPreparation,prepareGstExport} from "@/lib/gst-report.functions";
import {formatAggregateMinor} from "@/lib/finance-summary";
import {createCsv,downloadText} from "@/lib/import-export";
import {useAuth} from "@/lib/auth";
import {can} from "@/lib/permissions";
import {PageHeader} from "@/components/hub/States";
import {DataTable} from "@/components/hub/DataTable";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
export const Route=createFileRoute("/_hub/reports/gst")({validateSearch:gstReportSearch,head:()=>pageHead("GST preparation reports","Private GST summaries from immutable issued invoice snapshots; not filed returns."),component:GstReports});
function GstReports(){const route=getRouteApi("/_hub/reports/gst"),s=route.useSearch(),navigate=route.useNavigate();const {staff,configured}=useAuth();const fn=useServerFn(getGstPreparation),exp=useServerFn(prepareGstExport);const parsed=gstReportInput.safeParse(s);const allowed=configured&&can(staff,"finance.view")&&can(staff,"reports.view");const [csv,setCsv]=useState<string|null>(null);
 const result=useQuery({queryKey:["gst-preparation",staff?.user_id,s],enabled:allowed&&parsed.success,queryFn:()=>fn({data:gstReportInput.parse(s)})});
 const exportMutation=useMutation({mutationFn:exp,onSuccess:r=>{setCsv(createCsv(["Customer type","Channel","HSN","GST basis points","Invoice count","Taxable paise","CGST paise","SGST paise","UTGST paise","IGST paise"],r.rows.map(v=>[v.customer_type,v.channel,v.hsn,String(v.tax_bps),String(v.invoice_count),v.taxable_minor,v.cgst_minor,v.sgst_minor,v.utgst_minor,v.igst_minor])));}});
 function filter(key:"from"|"to"|"channel"|"warehouse_id",value:string){setCsv(null);void navigate({search:prev=>({...prev,[key]:value,page:0}),replace:true});}
 return <div className="space-y-5"><PageHeader title="GST preparation reports" description="Choose monthly, quarterly or financial-year dates (maximum 366 days). B2B/B2C, channel, HSN and tax-rate summaries use issued invoice snapshots. Not a filed return or ITC eligibility determination."/>
 <div className="grid gap-3 sm:grid-cols-2">{([['from','From date'],['to','To date'],['warehouse_id','Warehouse ID (optional)']] as const).map(([key,label])=><div key={key}><Label htmlFor={`gst-report-${key}`}>{label}</Label><Input id={`gst-report-${key}`} type={key==='warehouse_id'?'text':'date'} value={s[key]} onChange={e=>filter(key,e.target.value)}/></div>)}<div><Label htmlFor="gst-report-channel">Channel</Label><select id="gst-report-channel" className="h-9 w-full rounded-md border bg-background px-3" value={s.channel} onChange={e=>filter('channel',e.target.value)}>{['','manual','website','wholesale','amazon','flipkart','myntra'].map(c=><option value={c} key={c}>{c||'All channels'}</option>)}</select></div></div>
 {!allowed?<p>Finance and report permissions required.</p>:!parsed.success?<p role="status">Choose a valid ordered date range and filters.</p>:result.isError?<p role="alert">Report unavailable. <Button onClick={()=>void result.refetch()}>Try again</Button></p>:result.isPending?<p>Loading issued invoice summaries…</p>:<><p>{result.data.invoice_count} issued invoices · {formatAggregateMinor(result.data.invoice_total_minor)} invoice value · {formatAggregateMinor(result.data.accounting_credit_minor)} accounting credits (not deducted from GST)</p><p className="text-sm">{result.data.notice}</p><DataTable rows={result.data.rows} rowKey={r=>`${r.customer_type}-${r.channel}-${r.hsn}-${r.tax_bps}`} total={result.data.total} page={s.page} pageSize={25} onPageChange={page=>{setCsv(null);void navigate({search:prev=>({...prev,page}),replace:true});}} columns={[{key:'type',label:'Customer/channel',render:r=>`${r.customer_type} · ${r.channel}`},{key:'hsn',label:'HSN / GST',render:r=>`${r.hsn} · ${r.tax_bps/100}%`},{key:'taxable',label:'Taxable value',render:r=>formatAggregateMinor(r.taxable_minor)},{key:'cgst',label:'CGST',render:r=>formatAggregateMinor(r.cgst_minor)},{key:'sgst',label:'SGST',render:r=>formatAggregateMinor(r.sgst_minor)},{key:'utgst',label:'UTGST',render:r=>formatAggregateMinor(r.utgst_minor)},{key:'igst',label:'IGST',render:r=>formatAggregateMinor(r.igst_minor)}]}/><Button disabled={exportMutation.isPending} onClick={()=>{setCsv(null);exportMutation.mutate({data:gstReportInput.parse(s)});}}>Prepare audited page CSV</Button>{csv&&<Button variant="outline" onClick={()=>downloadText('gst-preparation-page.csv',csv)}>Download prepared GST CSV</Button>}{exportMutation.isError&&<p role="alert">Export failed; nothing was marked as filed.</p>}</>}
 </div>;
}
