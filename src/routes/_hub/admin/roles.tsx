import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { PageHeader } from "@/components/hub/States";
import { PERMISSIONS, ROLE_LABELS, ROLE_PERMISSIONS, ROLES } from "@/lib/permissions";

export const Route = createFileRoute("/_hub/admin/roles")({
  head: () => ({ meta: [{ title: "Roles and permissions — SUFISILK Business Hub" }, { name: "robots", content: "noindex" }] }),
  component: Roles,
});

function Roles() {
  return (
    <>
      <PageHeader title="Roles and permissions" description="What each staff role can do. Enforced by the database, not just the menu." />
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="sticky left-0 bg-muted px-3 py-2 text-left font-medium">Permission</th>
              {ROLES.map((r) => (
                <th key={r} className="whitespace-nowrap px-3 py-2 text-center text-xs font-medium">{ROLE_LABELS[r]}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PERMISSIONS.map((p) => (
              <tr key={p} className="border-t">
                <td className="sticky left-0 whitespace-nowrap bg-card px-3 py-1.5 font-mono text-xs">{p}</td>
                {ROLES.map((r) => (
                  <td key={r} className="px-3 py-1.5 text-center">
                    {ROLE_PERMISSIONS[r].includes(p) ? <Check className="mx-auto size-4 text-success" aria-label="Allowed" /> : <span className="text-muted-foreground/40">·</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
