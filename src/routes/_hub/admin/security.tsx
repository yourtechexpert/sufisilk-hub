import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/hub/States";
import { AccessGate } from "@/components/hub/AccessGate";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { checkInfrastructure } from "@/lib/diagnostics";
import { useAuth } from "@/lib/auth";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/_hub/admin/security")({
  head: () =>
    pageHead(
      "Security Center",
      "Private SUFISILK staff account security and verification readiness.",
    ),
  component: Security,
});
function Security() {
  const { configured, session, staff } = useAuth();
  const health = useQuery({
    queryKey: ["system-status", session?.user.id ?? null],
    queryFn: checkInfrastructure,
    enabled: configured,
    staleTime: 60_000,
  });
  const live = (name: string) => {
    const c = health.data?.checks.find((x) => x.name === name);
    if (!configured) return "Unavailable";
    if (health.isPending) return "Checking…";
    if (!c) return "Check could not run";
    return `${c.status === "verified" ? "Verified" : c.status === "blocked" ? "Unavailable" : "Not verified"} · ${c.detail}`;
  };
  const rows = [
    [
      "Staff authentication",
      live("Staff authentication"),
    ],
    ["Your account", session ? `${staff?.status ?? "No staff profile"}` : "Not signed in"],
    ["Public staff registration", "No registration screen · provider setting not verified"],
    ["Owner provisioning", "Initial Super Admin provisioned · repeat owner provisioning is refused by the database"],
    ["Multi-factor authentication", "Not implemented · mandatory enforcement disabled"],
    [
      "Password policy",
      "Reset form: 12+ characters, one letter and one number · provider policy not verified",
    ],
    ["Session timeout", "Configured value is not an enforced inactivity timeout"],
    ["Database authorization", live("Authorized audit access")],
    ["Permission checks", live("Permission functions")],
    ["Privileged accounts", "Live account inventory not verified"],
    ["Security events and advisors", "Unavailable until database inspection"],
  ];
  return (
    <AccessGate permission="settings.view">
      <div className="space-y-5">
        <PageHeader title="Security Center" description="Account access and security readiness" />
        <Badge variant="secondary">Acceptance pending</Badge>
        <dl className="divide-y border-y">
          {rows.map(([label, value]) => (
            <div key={label} className="grid gap-1 py-4 sm:grid-cols-[14rem_minmax(0,1fr)]">
              <dt className="text-sm font-medium">{label}</dt>
              <dd className="text-sm text-muted-foreground">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </AccessGate>
  );
}
