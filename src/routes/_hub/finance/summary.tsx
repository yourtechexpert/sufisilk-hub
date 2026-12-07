import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { financeSearch, financeDateRange, formatAggregateMinor } from "@/lib/finance-summary";
import { getFinanceSummary } from "@/lib/finance-summary.functions";
import { pageHead } from "@/lib/page-head";
import { useAuth } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { PageHeader } from "@/components/hub/States";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
export const Route = createFileRoute("/_hub/finance/summary")({
  validateSearch: financeSearch,
  head: () =>
    pageHead(
      "Finance summary",
      "Private recorded cash, supplier balances and invoice-tax summary.",
    ),
  component: Summary,
});
function Summary() {
  const route = getRouteApi("/_hub/finance/summary");
  const s = route.useSearch();
  const navigate = route.useNavigate();
  const { staff, configured } = useAuth();
  const valid = financeDateRange.safeParse(s);
  const fn = useServerFn(getFinanceSummary);
  const result = useQuery({
    queryKey: ["finance-summary", staff?.user_id, s.from, s.to],
    enabled: configured && can(staff, "finance.view") && valid.success,
    queryFn: () => fn({ data: s }),
  });
  return (
    <>
      <PageHeader
        title="Recorded finance and GST summary"
        description="Date-filtered recorded figures, not a complete profit calculation or tax return. Order values use creation dates; returns and cash use record dates; invoices and expenses use issue dates. Supplier balances are current, not historical. COD fees also appear in expenses—do not count them twice."
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {(["from", "to"] as const).map((k) => (
          <div key={k}>
            <Label htmlFor={`finance-${k}`}>
              {k === "from" ? "From date (India time)" : "Through date (inclusive)"}
            </Label>
            <Input
              id={`finance-${k}`}
              type="date"
              value={s[k]}
              onChange={(e) =>
                void navigate({ search: { ...s, [k]: e.target.value }, replace: true })
              }
            />
          </div>
        ))}
      </div>
      {!valid.success ? (
        <p>Choose a date range up to one year.</p>
      ) : result.isPending ? (
        <Skeleton className="h-40" />
      ) : result.isError ? (
        <p role="alert">
          Finance summary unavailable.{" "}
          <Button onClick={() => void result.refetch()}>Try again</Button>
        </p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(result.data)
              .filter(([k]) => k !== "channels")
              .map(([k, value]) => (
                <section key={k} className="rounded-lg border bg-card p-4">
                  <h2 className="text-sm text-muted-foreground">
                    {k.replaceAll("_minor", "").replaceAll("_", " ")}
                  </h2>
                  <p className="mt-2 text-xl font-semibold">
                    {formatAggregateMinor(String(value))}
                  </p>
                </section>
              ))}
          </div>
          <section className="space-y-2 rounded-lg border bg-card p-4">
            <h2 className="font-semibold">Dispatched order value by recorded channel</h2>
            {result.data.channels.map((c) => (
              <p key={c.channel}>
                {c.channel}: {c.order_count} orders · {formatAggregateMinor(c.dispatched_minor)}
              </p>
            ))}
            <p className="text-sm text-muted-foreground">
              Channel cost allocation and settlement matching remain incomplete. Issued-invoice GST
              totals exclude input credits and subsequent statutory credit adjustments; obtain a
              reviewed GST report before filing.
            </p>
          </section>
        </>
      )}
    </>
  );
}
