import { createFileRoute, Link } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/hub/States";
import { AccessGate } from "@/components/hub/AccessGate";
import { pageHead } from "@/lib/page-head";
import { connectionConfig } from "@/lib/supabase";

export const Route = createFileRoute("/_hub/admin/integrations")({
  head: () =>
    pageHead(
      "Integration Center",
      "SUFISILK infrastructure and future service integration configuration status.",
    ),
  component: Integrations,
});
const integrations = [
  {
    name: "Existing SUFISILK database",
    category: "Infrastructure",
    status: connectionConfig.message,
  },
  { name: "GitHub", category: "Infrastructure", status: "Connected repository not verified" },
  {
    name: "SUFISILK storefront",
    category: "Infrastructure",
    status: "Phase 5C · not connected to Hub",
  },
  { name: "Storage", category: "Infrastructure", status: "Buckets and policies not verified" },
  {
    name: "Authentication email",
    category: "Infrastructure",
    status: "Delivery configuration not verified",
  },
  { name: "Razorpay", category: "Payments", status: "Phase 6 · disabled" },
  { name: "Shiprocket", category: "Shipping", status: "Phase 6 · disabled" },
  { name: "Direct couriers", category: "Shipping", status: "Phase 6 · disabled" },
  ...["Amazon India", "Flipkart", "Myntra", "Meesho", "AJIO", "Nykaa"].map((name) => ({
    name,
    category: "Marketplaces",
    status: "Phase 7B · disabled",
  })),
  ...[
    "Google Analytics",
    "Google Tag Manager",
    "Meta",
    "Google Merchant Center",
    "Email marketing",
  ].map((name) => ({ name, category: "Marketing", status: "Later phase · disabled" })),
];
function Integrations() {
  const [query, setQuery] = useState("");
  const rows = integrations.filter((i) =>
    `${i.name} ${i.category}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <AccessGate permission="settings.view">
      <div className="space-y-5">
        <PageHeader
          title="Integration Center"
          description="Infrastructure and sales channels"
          actions={
            <Button asChild variant="outline" size="sm">
              <Link to="/admin/health">
                <ExternalLink />
                System health
              </Link>
            </Button>
          }
        />
        <Input
          aria-label="Search integrations"
          placeholder="Search integrations"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="max-w-sm"
        />
        <div className="divide-y border-y">
          {rows.map((i) => (
            <div key={i.name} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <p className="text-sm font-medium">{i.name}</p>
                <p className="text-xs text-muted-foreground">{i.category}</p>
              </div>
              <Badge variant="secondary" className="max-w-full whitespace-normal text-right">
                {i.status}
              </Badge>
            </div>
          ))}
          {!rows.length && (
            <p className="py-8 text-sm text-muted-foreground">No matching integrations.</p>
          )}
        </div>
      </div>
    </AccessGate>
  );
}
