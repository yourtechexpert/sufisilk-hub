import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { EmptyState, PageHeader } from "@/components/hub/States";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getSupabase } from "@/lib/supabase";
import { useAuth, type StaffProfile } from "@/lib/auth";
import { can, ROLE_LABELS, ROLES, type Role, type StaffStatus } from "@/lib/permissions";

export const Route = createFileRoute("/_hub/admin/staff")({
  head: () => ({ meta: [{ title: "Staff — SUFISILK Business Hub" }, { name: "robots", content: "noindex" }] }),
  component: Staff,
});

const STATUSES: StaffStatus[] = ["invited", "active", "suspended", "deactivated"];

function Staff() {
  const { configured, staff: me } = useAuth();
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const allowed = can(me, "staff.view");
  const manage = can(me, "staff.manage");
  const list = useQuery({
    queryKey: ["staff_members"],
    enabled: configured && allowed,
    queryFn: async () => {
      const sb = getSupabase();
      if (!sb) return [];
      const { data, error } = await sb.from("staff_members").select("user_id,email,full_name,role,status").order("email");
      if (error) throw new Error("Could not load staff");
      return data as StaffProfile[];
    },
  });
  const update = useMutation({
    mutationFn: async (v: { user_id: string; role?: Role; status?: StaffStatus }) => {
      const sb = getSupabase();
      if (!sb) throw new Error("Not connected");
      const { error } = await sb.rpc("admin_update_staff", { p_user_id: v.user_id, p_role: v.role ?? null, p_status: v.status ?? null });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => { toast.success("Staff member updated"); void qc.invalidateQueries({ queryKey: ["staff_members"] }); void qc.invalidateQueries({ queryKey: ["audit_logs"] }); },
    onError: () => toast.error("You don't have permission to make that change."),
  });
  const rows = (list.data ?? []).filter((s) => `${s.email} ${s.full_name ?? ""}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <PageHeader title="Staff" description="Staff accounts, roles and account status. No public registration." />
      <Input placeholder="Search staff" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-sm" />
      {!configured ? (
        <EmptyState icon={Users} title="Available after the database is connected" />
      ) : !allowed ? (
        <EmptyState icon={Users} title="You don't have permission to view staff" />
      ) : list.isLoading ? (
        <Skeleton className="h-40 w-full" />
      ) : rows.length === 0 ? (
        <EmptyState icon={Users} title="No staff found" />
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Role</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
            <TableBody>
              {rows.map((s) => (
                <TableRow key={s.user_id}>
                  <TableCell className="font-medium">{s.full_name ?? "—"}</TableCell>
                  <TableCell>{s.email}</TableCell>
                  <TableCell>
                    {manage && s.user_id !== me?.user_id ? (
                      <Select value={s.role ?? ""} onValueChange={(v) => update.mutate({ user_id: s.user_id, role: v as Role })}>
                        <SelectTrigger className="h-8 w-48"><SelectValue placeholder="No role" /></SelectTrigger>
                        <SelectContent>{ROLES.map((r) => <SelectItem key={r} value={r}>{ROLE_LABELS[r]}</SelectItem>)}</SelectContent>
                      </Select>
                    ) : s.role ? ROLE_LABELS[s.role] : "No role"}
                  </TableCell>
                  <TableCell>
                    {manage && s.user_id !== me?.user_id ? (
                      <Select value={s.status} onValueChange={(v) => update.mutate({ user_id: s.user_id, status: v as StaffStatus })}>
                        <SelectTrigger className="h-8 w-36"><SelectValue /></SelectTrigger>
                        <SelectContent>{STATUSES.map((st) => <SelectItem key={st} value={st} className="capitalize">{st}</SelectItem>)}</SelectContent>
                      </Select>
                    ) : <Badge variant={s.status === "active" ? "default" : "secondary"} className="capitalize">{s.status}</Badge>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}
