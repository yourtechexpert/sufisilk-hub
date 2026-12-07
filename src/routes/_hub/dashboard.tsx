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
  return (
    <>
      <PageHeader
        title={staff?.full_name ? `Welcome, ${staff.full_name.split(" ")[0]}` : "Dashboard"}
        description={`${BUSINESS.name} · ${BUSINESS.currency} · ${BUSINESS.timezone}`}
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <Section title="Sales overview" icon={ShoppingBag} className="lg:col-span-2">
          <EmptyState icon={ShoppingBag} title="No sales data yet">
            No verified order connection is available.
          </EmptyState>
        </Section>
        <Section title="System status" icon={ServerCog}>
          <StatusRow label="Business Hub application" value="Running" tone="ok" />
          <StatusRow
            label="Database connection"
            value={configured ? "Configured · not verified" : "Awaiting authorization"}
            tone="warn"
          />
          <StatusRow
            label="Staff authentication"
            value={configured ? (session ? "Signed in · staff access checked separately" : "Not verified") : "Unavailable"}
            tone={session ? "ok" : "off"}
          />
          <StatusRow label="Foundation migration" value="Applied · live acceptance pending" tone="warn" />
        </Section>
        <Section title="Product overview" icon={Package}>
          <EmptyState icon={Package} title="Catalog not migrated">
            Existing storefront products have not been reconciled or imported.
          </EmptyState>
        </Section>
        <Section title="Inventory overview" icon={Boxes}>
          <EmptyState icon={Boxes} title="No inventory tracked">
            No verified inventory ledger is available.
          </EmptyState>
        </Section>
        <Section title="Pending approvals" icon={ClipboardCheck}>
          <EmptyState icon={ClipboardCheck} title="Approvals not available yet" />
        </Section>
        <Section title="Recent activity" icon={Activity} className="lg:col-span-2">
          <EmptyState icon={Activity} title="Activity summary not connected">
            Staff actions and settings changes are logged here.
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
