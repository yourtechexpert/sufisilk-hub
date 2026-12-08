import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { PackageX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { lowStockPage } from "@/lib/low-stock.functions";
import { useDebounced } from "@/hooks/use-debounced";
import { DataTable } from "./DataTable";
import { EmptyState, PageHeader } from "./States";
export function LowStockPage({ q, page, onSearch }: { q: string; page: number; onSearch: (q: string, page: number) => void }) {
  const { staff, configured } = useAuth(); const fn = useServerFn(lowStockPage); const term = useDebounced(q.slice(0, 100));
  const list = useQuery({ queryKey: ["low-stock", staff?.user_id, term, page], enabled: configured && can(staff, "inventory.view"), queryFn: () => fn({ data: { q: term, page } }) });
  return <>
    <PageHeader title="Low-stock alerts" description="Active materials whose total stock across all warehouses is at or below their reorder level. Materials without a reorder level are not listed." actions={<Button asChild variant="outline"><Link to="/purchasing/requests" search={{ q: "", page: 0 }}>Create purchase request</Link></Button>} />
    <Input aria-label="Search low-stock materials" value={q} onChange={(e) => onSearch(e.target.value, 0)} />
    {list.isPending ? <Skeleton className="h-40" /> : list.isError ? <EmptyState icon={PackageX} title="Alerts could not be loaded" action={<Button onClick={() => void list.refetch()}>Try again</Button>} /> :
      !list.data.rows.length && page === 0 ? <EmptyState icon={PackageX} title="No materials need reordering" /> :
      <DataTable rows={list.data.rows} rowKey={(r) => r.id} total={list.data.total} page={page} pageSize={25} onPageChange={(p) => onSearch(q, p)} columns={[
        { key: "name", label: "Material", render: (r) => <div><strong>{r.name}</strong><p className="text-muted-foreground">{r.internal_code || "No internal code"} · {r.category}</p></div> },
        { key: "on_hand", label: "On hand", render: (r) => `${r.on_hand} ${r.unit}` },
        { key: "reorder", label: "Reorder level", render: (r) => `${r.reorder_level} ${r.unit}` },
        { key: "shortfall", label: "Below level by", render: (r) => `${r.shortfall} ${r.unit}` },
      ]} />}
  </>;
}
