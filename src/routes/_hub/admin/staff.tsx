import { pageHead } from "@/lib/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { EmptyState, PageHeader } from "@/components/hub/States";
import { DataTable } from "@/components/hub/DataTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { getSupabase } from "@/lib/supabase";
import { useAuth, type StaffProfile } from "@/lib/auth";
import { can, ROLE_LABELS, ROLES, type Role, type StaffStatus } from "@/lib/permissions";
import { useDebounced } from "@/hooks/use-debounced";
import { searchTerm } from "@/lib/query-filters";

export const Route = createFileRoute("/_hub/admin/staff")({
  head: () => pageHead("Staff", "Private SUFISILK staff account and role administration."),
  component: Staff,
});
const STATUSES: StaffStatus[] = ["invited", "active", "suspended", "deactivated"];
const PAGE_SIZE = 25;
type Change = { user_id: string; name: string; role?: Role; status?: StaffStatus };
function Staff() {
  const { configured, staff: me } = useAuth();
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const term = useDebounced(searchTerm(q));
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sort, setSort] = useState("email");
  const [page, setPage] = useState(0);
  const [pending, setPending] = useState<Change | null>(null);
  const allowed = can(me, "staff.view");
  const manage = can(me, "staff.manage");
  const list = useQuery({
    queryKey: ["staff_members", me?.user_id, term, roleFilter, statusFilter, sort, page],
    enabled: configured && allowed,
    queryFn: async ({ signal }) => {
      const sb = getSupabase();
      if (!sb) throw new Error("Not connected");
      let query = sb
        .from("staff_members")
        .select("user_id,email,full_name,role,status", { count: "exact" });
      if (term) query = query.or(`email.ilike.%${term}%,full_name.ilike.%${term}%`);
      if (roleFilter !== "all") query = query.eq("role", roleFilter);
      if (statusFilter !== "all") query = query.eq("status", statusFilter);
      const { data, error, count } = await query
        .order(sort, { ascending: true })
        .order("user_id")
        .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1)
        .abortSignal(signal);
      if (error) throw new Error("Could not load staff");
      return { rows: (data ?? []) as StaffProfile[], total: count ?? 0 };
    },
  });
  const update = useMutation({
    mutationFn: async (v: Change) => {
      const sb = getSupabase();
      if (!sb || !manage || v.user_id === me?.user_id) throw new Error("Not authorized");
      const { error } = await sb.rpc("admin_update_staff", {
        p_user_id: v.user_id,
        p_role: v.role ?? null,
        p_status: v.status ?? null,
      });
      if (error) throw new Error("Update failed");
    },
    onSuccess: () => {
      toast.success("Staff member updated");
      setPending(null);
      void qc.invalidateQueries({ queryKey: ["staff_members"] });
      void qc.invalidateQueries({ queryKey: ["audit_logs"] });
    },
    onError: () => toast.error("The change could not be saved. Check your access and try again."),
  });
  const requestRole = (s: StaffProfile, value: string) => {
    const role = ROLES.find((r) => r === value);
    if (role && role !== s.role)
      setPending({ user_id: s.user_id, name: s.full_name ?? s.email, role });
  };
  const requestStatus = (s: StaffProfile, value: string) => {
    const status = STATUSES.find((r) => r === value);
    if (status && status !== s.status)
      setPending({ user_id: s.user_id, name: s.full_name ?? s.email, status });
  };
  return (
    <>
      <PageHeader title="Staff" description="Staff accounts, roles and account status" />
      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        <Input
          aria-label="Search staff"
          placeholder="Search staff"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(0);
          }}
        />
        <Select
          value={roleFilter}
          onValueChange={(v) => {
            setRoleFilter(v);
            setPage(0);
          }}
        >
          <SelectTrigger aria-label="Filter staff by role">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All roles</SelectItem>
            {ROLES.map((r) => (
              <SelectItem key={r} value={r}>
                {ROLE_LABELS[r]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={statusFilter}
          onValueChange={(v) => {
            setStatusFilter(v);
            setPage(0);
          }}
        >
          <SelectTrigger aria-label="Filter staff by status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All account statuses</SelectItem>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={sort}
          onValueChange={(v) => {
            setSort(v);
            setPage(0);
          }}
        >
          <SelectTrigger aria-label="Sort staff">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="email">Sort by email</SelectItem>
            <SelectItem value="full_name">Sort by name</SelectItem>
            <SelectItem value="role">Sort by role</SelectItem>
            <SelectItem value="status">Sort by status</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {!configured ? (
        <EmptyState icon={Users} title="Available after the database is connected" />
      ) : !allowed ? (
        <EmptyState icon={Users} title="You don't have permission to view staff" />
      ) : list.isLoading ? (
        <Skeleton className="h-40 w-full" />
      ) : list.isError ? (
        <EmptyState
          icon={Users}
          title="Staff could not be loaded"
          action={
            <Button variant="outline" onClick={() => void list.refetch()}>
              Try again
            </Button>
          }
        />
      ) : !list.data?.rows.length ? (
        <EmptyState icon={Users} title="No staff found" />
      ) : (
        <DataTable
          columns={[
            {
              key: "name",
              label: "Name",
              render: (s: StaffProfile) => (
                <span className="font-medium">{s.full_name ?? "—"}</span>
              ),
            },
            { key: "email", label: "Email", render: (s: StaffProfile) => s.email },
            {
              key: "role",
              label: "Role",
              render: (s: StaffProfile) =>
                manage && s.user_id !== me?.user_id && s.role !== "super_admin" ? (
                  <Select
                    value={s.role ?? ""}
                    disabled={update.isPending}
                    onValueChange={(v) => requestRole(s, v)}
                  >
                    <SelectTrigger aria-label={`Role for ${s.email}`} className="h-8 w-48">
                      <SelectValue placeholder="No role" />
                    </SelectTrigger>
                    <SelectContent>
                      {ROLES.filter((r) => r !== "super_admin").map((r) => (
                        <SelectItem key={r} value={r}>
                          {ROLE_LABELS[r]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : s.role ? (
                  ROLE_LABELS[s.role]
                ) : (
                  "No role"
                ),
            },
            {
              key: "status",
              label: "Status",
              render: (s: StaffProfile) =>
                manage && s.user_id !== me?.user_id && s.role !== "super_admin" ? (
                  <Select
                    value={s.status}
                    disabled={update.isPending}
                    onValueChange={(v) => requestStatus(s, v)}
                  >
                    <SelectTrigger aria-label={`Status for ${s.email}`} className="h-8 w-36">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUSES.map((st) => (
                        <SelectItem key={st} value={st}>
                          {st}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge variant={s.status === "active" ? "default" : "secondary"}>
                    {s.status}
                  </Badge>
                ),
            },
          ]}
          rows={list.data.rows}
          rowKey={(s) => s.user_id}
          page={page}
          pageSize={PAGE_SIZE}
          total={list.data.total}
          onPageChange={setPage}
        />
      )}
      <p className="text-xs text-muted-foreground">
        Invitations and profile editing are not implemented. Super Admin changes remain unavailable
        until last-owner protection is verified in the database.
      </p>
      <AlertDialog
        open={Boolean(pending)}
        onOpenChange={(open) => {
          if (!open && !update.isPending) setPending(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm staff change</AlertDialogTitle>
            <AlertDialogDescription>
              {pending?.name}:{" "}
              {pending?.role
                ? `change role to ${ROLE_LABELS[pending.role]}`
                : `change account status to ${pending?.status}`}
              . The database must authorize and audit this change.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={update.isPending}>Cancel</AlertDialogCancel>
            <Button
              disabled={update.isPending}
              onClick={() => {
                if (pending) update.mutate(pending);
              }}
            >
              {update.isPending ? "Saving…" : "Confirm change"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
