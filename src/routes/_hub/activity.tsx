import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { History } from "lucide-react";
import { useState } from "react";
import { EmptyState, PageHeader } from "@/components/hub/States";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getSupabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import { can } from "@/lib/permissions";

export const Route = createFileRoute("/_hub/activity")({
  head: () => ({ meta: [{ title: "Activity logs — SUFISILK Business Hub" }, { name: "robots", content: "noindex" }] }),
  component: ActivityPage,
});

type Log = { id: string; created_at: string; actor_email: string | null; action: string; entity: string | null; details: unknown };

function ActivityPage() {
  const { configured, staff } = useAuth();
  const [q, setQ] = useState("");
  const allowed = can(staff, "audit.view");
  const logs = useQuery({
    queryKey: ["audit_logs"],
    enabled: configured && allowed,
    queryFn: async () => {
      const sb = getSupabase();
      if (!sb) return [];
      const { data, error } = await sb.from("audit_logs").select("id,created_at,actor_email,action,entity,details").order("created_at", { ascending: false }).limit(200);
      if (error) throw new Error("Could not load activity logs");
      return data as Log[];
    },
  });
  const rows = (logs.data ?? []).filter((l) => `${l.action} ${l.entity ?? ""} ${l.actor_email ?? ""}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <PageHeader title="Activity logs" description="Audit trail of staff actions and administrative changes." />
      <Input placeholder="Filter by action, area or staff email" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-sm" />
      {!configured ? (
        <EmptyState icon={History} title="Available after the database is connected" />
      ) : !allowed ? (
        <EmptyState icon={History} title="You don't have permission to view activity logs" />
      ) : logs.isLoading ? (
        <Skeleton className="h-40 w-full" />
      ) : logs.isError ? (
        <p className="text-sm text-destructive">Activity logs could not be loaded. Try refreshing.</p>
      ) : rows.length === 0 ? (
        <EmptyState icon={History} title="No activity recorded yet" />
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader><TableRow><TableHead>When</TableHead><TableHead>Staff</TableHead><TableHead>Action</TableHead><TableHead>Area</TableHead></TableRow></TableHeader>
            <TableBody>
              {rows.map((l) => (
                <TableRow key={l.id}>
                  <TableCell className="whitespace-nowrap text-muted-foreground">{new Date(l.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</TableCell>
                  <TableCell>{l.actor_email ?? "System"}</TableCell>
                  <TableCell className="font-medium">{l.action}</TableCell>
                  <TableCell>{l.entity ?? "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}
