import {useQuery} from "@tanstack/react-query";
import {useServerFn} from "@tanstack/react-start";
import {getBusinessSummary} from "@/lib/overview.functions";
import {useAuth} from "@/lib/auth";
import {can} from "@/lib/permissions";
import {formatInr} from "@/lib/money";
import {Skeleton} from "@/components/ui/skeleton";
export function useBusinessSummary(){const {staff,configured}=useAuth();const fn=useServerFn(getBusinessSummary);return useQuery({queryKey:["business-summary",staff?.user_id],enabled:configured&&can(staff,"dashboard.view"),queryFn:()=>fn()});}
export function BusinessSummary(){const query=useBusinessSummary();if(query.isPending)return <Skeleton className="h-24"/>;if(query.isError)return <p role="alert" className="text-sm text-destructive">Business totals could not be loaded.</p>;const data=query.data;if(!data)return null;
const rows:[[string,string],...[string,string][]]=[["Orders recorded",data.orders===null?"Restricted":String(data.orders)],["Products registered",data.products===null?"Restricted":String(data.products)],["Raw material stock positions",data.raw_stock_positions===null?"Restricted":String(data.raw_stock_positions)],["Finished units available",data.finished_units===null?"Restricted":String(data.finished_units)],["Purchase approvals",data.purchase_approvals===null?"Restricted":String(data.purchase_approvals)],["Quality approvals",data.quality_approvals===null?"Restricted":String(data.quality_approvals)],["Payments recorded (including tax)",data.payments_minor===null?"Restricted":formatTotal(data.payments_minor)],["Expenses recorded",data.expenses_minor===null?"Restricted":formatTotal(data.expenses_minor)]];
return <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{rows.map(([label,value])=><div key={label} className="rounded-lg border bg-card p-4"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-2 text-xl font-semibold">{value}</p></div>)}</div>;}
function formatTotal(text:string){const n=Number(text);return Number.isSafeInteger(n)?formatInr(n):`INR paise: ${text}`;}
