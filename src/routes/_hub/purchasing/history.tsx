import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { pageHead } from "@/lib/page-head";
import { recordSearch } from "@/lib/core-records";
import { useAuth } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { useDebounced } from "@/hooks/use-debounced";
import { listQuotationHistory } from "@/lib/supplier-links.functions";
import { PageHeader } from "@/components/hub/States";
import { DataTable } from "@/components/hub/DataTable";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatInr } from "@/lib/money";
export const Route = createFileRoute("/_hub/purchasing/history")({
  validateSearch: recordSearch,
  head: () => pageHead("Supplier price history", "Private SUFISILK quotation revisions."),
  component: History,
});
function History() {
  const route = getRouteApi("/_hub/purchasing/history");
  const { q, page } = route.useSearch();
  const navigate = route.useNavigate();
  const { staff, configured } = useAuth();
  const fn = useServerFn(listQuotationHistory);
  const term = useDebounced(q.slice(0, 100));
  const list = useQuery({
    queryKey: ["quotation-history", staff?.user_id, term, page],
    enabled: configured && can(staff, "suppliers.view"),
    queryFn: () => fn({ data: { q: term, page } }),
  });
  return (
    <>
      <PageHeader
        title="Supplier price history"
        description="Read-only quotation revisions captured from this checkpoint onward. Retired reference prices remain unchanged in history. This is private staff information and never appears in supplier links."
      />
      <Input
        aria-label="Search supplier price history"
        value={q}
        onChange={(e) => void navigate({ search: { q: e.target.value, page: 0 }, replace: true })}
      />
      {list.isPending ? (
        <Skeleton className="h-40" />
      ) : list.isError ? (
        <p role="alert">
          Price history could not be loaded.{" "}
          <Button onClick={() => void list.refetch()}>Try again</Button>
        </p>
      ) : (
        <DataTable
          rows={list.data.rows}
          total={list.data.total}
          rowKey={(r) => r.id}
          page={page}
          pageSize={25}
          onPageChange={(page) => void navigate({ search: { q, page }, replace: true })}
          columns={[
            {
              key: "name",
              label: "Quotation / revision",
              render: (r) => `${r.name} · ${r.revision}`,
            },
            { key: "supplier", label: "Supplier", render: (r) => r.supplier },
            {
              key: "material",
              label: "Material / original fragrance",
              render: (r) => `${r.material} · ${r.supplier_fragrance_name}`,
            },
            {
              key: "price",
              label: "Price",
              render: (r) => `${formatInr(r.unit_price_minor)} / ${r.unit}`,
            },
            {
              key: "valid",
              label: "Minimum / valid until",
              render: (r) => `${r.minimum_quantity} · ${r.valid_until}`,
            },
            {
              key: "active",
              label: "Active at revision",
              render: (r) => (r.active ? "Yes" : "No"),
            },
            {
              key: "notes",
              label: "Original notes",
              render: (r) => <p className="whitespace-pre-wrap">{r.notes}</p>,
            },
          ]}
        />
      )}
    </>
  );
}
