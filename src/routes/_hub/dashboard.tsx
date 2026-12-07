import { pageHead } from "@/lib/page-head";
import { createFileRoute } from "@tanstack/react-router";
import {
  Activity,
  Boxes,
  ClipboardCheck,
  Package,
  ServerCog,
  ShoppingBag,
  Store,
} from "lucide-react";
import { PageHeader, EmptyState } from "@/components/hub/States";
import { Section, StatusRow } from "@/components/hub/Stat";
import { useAuth } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";
import { checkInfrastructure } from "@/lib/diagnostics";
import { BusinessSummary } from "@/components/hub/BusinessSummary";
import { Link } from "@tanstack/react-router";
import { BUSINESS } from "@/lib/business";

export const Route = createFileRoute("/_hub/dashboard")({
  head: () => pageHead("Dashboard", "Private SUFISILK business overview and module availability."),
  component: Dashboard,
});

const CHANNELS = [
  "SUFISILK Storefront",
  "Amazon India",
  "Flipkart",
  "Myntra",
  "Meesho",
  "AJIO",
  "Nykaa",
];

function Dashboard() {
  const { configured, session, staff } = useAuth();
  const health = useQuery({
    queryKey: ["system-status", session?.user.id ?? null],
    queryFn: checkInfrastructure,
    enabled: configured,
    staleTime: 60_000,
  });
  return (
    <>
      <PageHeader
        title={staff?.full_name ? `Welcome, ${staff.full_name.split(" ")[0]}` : "Dashboard"}
        description={`${BUSINESS.name} · ${BUSINESS.currency} · ${BUSINESS.timezone}`}
      />
      <BusinessSummary />
      <div className="grid gap-4 lg:grid-cols-3">
        <Section title="Sales overview" icon={ShoppingBag} className="lg:col-span-2">
          <EmptyState icon={ShoppingBag} title="Manual sales operations">
            Manual orders and payment records are available to authorized staff. Checkout and marketplace imports remain unconnected.
          </EmptyState>
        </Section>
        <Section title="System status" icon={ServerCog}>
          <StatusRow label="Business Hub application" value="Running" tone="ok" />
          {!configured || health.isPending ? (
            <StatusRow label="Live checks" value={configured ? "Checking…" : "Unavailable"} tone="off" />
          ) : health.isError ? (
            <StatusRow label="Live checks" value="Could not run" tone="warn" />
          ) : (
            health.data.checks.map((c) => (
              <StatusRow
                key={c.name}
                label={c.name}
                value={c.status === "verified" ? "Verified" : c.status === "blocked" ? "Unavailable" : "Not verified"}
                tone={c.status === "verified" ? "ok" : c.status === "blocked" ? "warn" : "off"}
              />
            ))
          )}
        </Section>
        <Section title="Product overview" icon={Package}>
          <EmptyState icon={Package} title="Catalog not migrated">
            Existing storefront products have not been reconciled or imported.
          </EmptyState>
        </Section>
        <Section title="Inventory overview" icon={Boxes}>
          <EmptyState icon={Boxes} title="Warehouse inventory">
            Raw material receipts, transfers, adjustments and quality-approved finished stock are tracked. Use the inventory pages for individual records.
          </EmptyState>
        </Section>
        <Section title="Pending approvals" icon={ClipboardCheck}>
          <Link to="/notifications" search={{q:"",page:0}} className="text-sm text-primary underline">Open your approval notifications</Link>
        </Section>
        <Section title="Recent activity" icon={Activity} className="lg:col-span-2">
          <EmptyState icon={Activity} title="Audited operations">
            Purchases, stock changes, production and orders are saved in the activity log.
          </EmptyState>
        </Section>
        <Section title="Sales channel status" icon={Store}>
          {CHANNELS.map((c) => (
            <StatusRow key={c} label={c} value="Not connected" tone="off" />
          ))}
        </Section>
      </div>
    </>
  );
}
