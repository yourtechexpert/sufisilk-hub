import { pageHead } from "@/lib/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { History } from "lucide-react";
import { useState } from "react";
import { EmptyState, PageHeader } from "@/components/hub/States";
import { DataTable } from "@/components/hub/DataTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { getSupabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { useDebounced } from "@/hooks/use-debounced";
import { searchTerm, indiaDayBoundary } from "@/lib/query-filters";
export const Route = createFileRoute("/_hub/activity")({
  head: () => pageHead("Activity logs", "Private SUFISILK administrative audit trail."),
  component: ActivityPage,
});
type Log = {
  id: string;
  created_at: string;
  actor_email: string | null;
  action: string;
  entity: string | null;
};
const PAGE_SIZE = 25;
function ActivityPage() {
  const { configured, staff } = useAuth();
  const [q, setQ] = useState("");
  const term = useDebounced(searchTerm(q));
  const [from, setFrom] = useState("");
  const [until, setUntil] = useState("");
  const [page, setPage] = useState(0);
  const allowed = can(staff, "audit.view");
  const invalidRange = Boolean(from && until && from > until);
  const logs = useQuery({
    queryKey: ["audit_logs", staff?.user_id, term, from, until, page],
    enabled: configured && allowed && !invalidRange,
    queryFn: async ({ signal }) => {
      const sb = getSupabase();
      if (!sb) throw new Error("Not connected");
      let query = sb
        .from("audit_logs")
        .select("id,created_at,actor_email,action,entity", { count: "exact" });
      if (term)
        query = query.or(
          `action.ilike.%${term}%,entity.ilike.%${term}%,actor_email.ilike.%${term}%`,
        );
      const start = indiaDayBoundary(from);
      const end = indiaDayBoundary(until, true);
      if (start) query = query.gte("created_at", start);
      if (end) query = query.lte("created_at", end);
      const { data, error, count } = await query
        .order("created_at", { ascending: false })
        .order("id")
        .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1)
        .abortSignal(signal);
      if (error) throw new Error("Could not load activity logs");
      return { rows: (data ?? []) as Log[], total: count ?? 0 };
    },
  });
  return (
    <>
      <PageHeader
        title="Activity logs"
        description="Administrative audit trail · India Standard Time"
      />
      <div className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="audit-search">Action, module or actor</Label>
          <Input
            id="audit-search"
            placeholder="Search activity"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
          />
        </div>
        <div className="min-w-0 space-y-1.5">
          <Label htmlFor="audit-from">From date</Label>
          <Input
            id="audit-from"
            type="date"
            value={from}
            onChange={(e) => {
              setFrom(e.target.value);
              setPage(0);
            }}
          />
        </div>
        <div className="min-w-0 space-y-1.5">
          <Label htmlFor="audit-until">Through date</Label>
          <Input
            id="audit-until"
            type="date"
            value={until}
            onChange={(e) => {
              setUntil(e.target.value);
              setPage(0);
            }}
          />
        </div>
      </div>
      {invalidRange ? (
        <p role="alert" className="text-sm text-destructive">
          The end date must be on or after the start date.
        </p>
      ) : !configured ? (
        <EmptyState icon={History} title="Available after the database is connected" />
      ) : !allowed ? (
        <EmptyState icon={History} title="You don't have permission to view activity logs" />
      ) : logs.isLoading ? (
        <Skeleton className="h-40 w-full" />
      ) : logs.isError ? (
        <EmptyState
          icon={History}
          title="Activity logs could not be loaded"
          action={
            <Button variant="outline" onClick={() => void logs.refetch()}>
              Try again
            </Button>
          }
        />
      ) : !logs.data?.rows.length ? (
        <EmptyState icon={History} title="No activity found" />
      ) : (
        <DataTable
          columns={[
            {
              key: "when",
              label: "When (IST)",
              render: (l: Log) => (
                <span className="whitespace-nowrap text-muted-foreground">
                  {new Date(l.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
                </span>
              ),
            },
            { key: "actor", label: "Staff", render: (l: Log) => l.actor_email ?? "System" },
            { key: "action", label: "Action", render: (l: Log) => l.action },
            { key: "entity", label: "Module", render: (l: Log) => l.entity ?? "—" },
          ]}
          rows={logs.data.rows}
          rowKey={(l) => l.id}
          page={page}
          pageSize={PAGE_SIZE}
          total={logs.data.total}
          onPageChange={setPage}
        />
      )}
    </>
  );
}
