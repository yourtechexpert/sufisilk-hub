import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/hub/States";
import { AccessGate } from "@/components/hub/AccessGate";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/_hub/admin/backup")({
  head: () =>
    pageHead(
      "Backup and recovery",
      "SUFISILK backup verification status and recovery responsibilities.",
    ),
  component: Backup,
});
function Backup() {
  return (
    <AccessGate permission="settings.view">
      <div className="space-y-5">
        <PageHeader
          title="Backup and recovery"
          description="Recovery readiness · no restore operations enabled"
        />
        <dl className="divide-y border-y">
          {[
            [
              "Database backups",
              "Not verified. The owner must confirm the existing project's plan, backup retention and point-in-time recovery availability.",
            ],
            [
              "Media recovery",
              "Not verified. Database backups alone do not guarantee recovery of stored files; inventory and separately back up storage objects.",
            ],
            [
              "Migration recovery",
              "Draft migration is unapplied. Before any change: inspect the schema, take an authorized backup, review dependencies and test a forward-recovery migration in isolation.",
            ],
            [
              "Code recovery",
              "Local development checkpoints are saved. An actual GitHub repository connection has not been verified; preserve any existing connection.",
            ],
            [
              "Configuration exports",
              "Unavailable until permissions, settings schema and export auditing are verified. Never export credentials, passwords or private keys.",
            ],
            [
              "CSV exports",
              "CSV downloads are not database backups and cannot restore authentication, access policies or storage files.",
            ],
            [
              "Recovery owner",
              "Business owner approves recovery. An authorized database administrator performs it in isolation before restoring production.",
            ],
          ].map(([label, value]) => (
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
