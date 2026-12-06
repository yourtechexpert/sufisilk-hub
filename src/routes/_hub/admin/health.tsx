import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { PageHeader } from "@/components/hub/States";
import { AccessGate } from "@/components/hub/AccessGate";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { pageHead } from "@/lib/page-head";
import { checkInfrastructure, type DiagnosticResult } from "@/lib/diagnostics";

export const Route = createFileRoute("/_hub/admin/health")({
  head: () =>
    pageHead(
      "System health",
      "Private SUFISILK infrastructure connection checks and operational status.",
    ),
  component: Health,
});
function Health() {
  const [result, setResult] = useState<DiagnosticResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  return (
    <AccessGate permission="settings.view">
      <div className="space-y-5">
        <PageHeader
          title="System health"
          description={
            result
              ? `Last check: ${new Date(result.checkedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST`
              : "No check has been run in this session."
          }
          actions={
            <Button
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                setError(false);
                try {
                  setResult(await checkInfrastructure());
                } catch {
                  setError(true);
                } finally {
                  setBusy(false);
                }
              }}
            >
              <RefreshCw className={busy ? "animate-spin" : ""} />
              {busy ? "Checking…" : "Run checks"}
            </Button>
          }
        />
        {error && (
          <p role="alert" className="text-sm text-destructive">
            Checks could not be completed. Try again.
          </p>
        )}
        <dl className="divide-y border-y">
          {result?.checks.map((c) => (
            <div key={c.name} className="grid gap-2 py-4 sm:grid-cols-[13rem_minmax(0,1fr)_auto]">
              <dt className="text-sm font-medium">{c.name}</dt>
              <dd className="text-sm text-muted-foreground">{c.detail}</dd>
              <dd>
                <Badge variant={c.status === "verified" ? "default" : "secondary"}>
                  {c.status === "unknown"
                    ? "Not verified"
                    : c.status === "blocked"
                      ? "Unavailable"
                      : "Verified"}
                </Badge>
              </dd>
            </div>
          ))}
        </dl>
        <p className="text-xs text-muted-foreground">
          Manual checks only · continuous monitoring is not active.
        </p>
      </div>
    </AccessGate>
  );
}
