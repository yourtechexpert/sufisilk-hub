import { pageHead } from "@/lib/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { AccessGate } from "@/components/hub/AccessGate";
import { PageHeader } from "@/components/hub/States";
import { PERMISSIONS, ROLE_LABELS, ROLE_PERMISSIONS, ROLES } from "@/lib/permissions";

export const Route = createFileRoute("/_hub/admin/roles")({
  head: () =>
    pageHead(
      "Roles and permissions",
      "SUFISILK default staff permission matrix and verification status.",
    ),
  component: Roles,
});

function Roles() {
  return (
    <AccessGate permission="staff.view">
      <PageHeader
        title="Roles and permissions"
        description="Default permission reference · live database enforcement is not yet verified."
      />
      <div className="min-w-0 max-w-full overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="sticky left-0 bg-muted px-3 py-2 text-left font-medium">Permission</th>
              {ROLES.map((r) => (
                <th key={r} className="whitespace-nowrap px-3 py-2 text-center text-xs font-medium">
                  {ROLE_LABELS[r]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PERMISSIONS.map((p) => (
              <tr key={p} className="border-t">
                <td className="sticky left-0 whitespace-nowrap bg-card px-3 py-1.5 font-mono text-xs">
                  {p}
                </td>
                {ROLES.map((r) => (
                  <td key={r} className="px-3 py-1.5 text-center">
                    {ROLE_PERMISSIONS[r].includes(p) ? (
                      <Check className="mx-auto size-4 text-success" aria-label="Allowed" />
                    ) : (
                      <span className="text-muted-foreground/40">·</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AccessGate>
  );
}
