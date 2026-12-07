import { createFileRoute, Link } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/hub/States";
import { AccessGate } from "@/components/hub/AccessGate";
import { pageHead } from "@/lib/page-head";
import { useQuery } from "@tanstack/react-query";
import { checkInfrastructure } from "@/lib/diagnostics";
import { useAuth } from "@/lib/auth";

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
    status: "Connection not verified",
  },
  { name: "GitHub", category: "Infrastructure", status: "Connected repository not verified" },
  {
    name: "SUFISILK storefront",
    category: "Infrastructure",
    status: "Not connected to Hub",
  },
  { name: "Storage", category: "Infrastructure", status: "Buckets and policies not verified" },
  {
    name: "Authentication email",
    category: "Infrastructure",
    status: "Delivery configuration not verified",
  },
  { name: "Razorpay", category: "Payments", status: "Disabled" },
  { name: "Shiprocket", category: "Shipping", status: "Disabled" },
  { name: "Direct couriers", category: "Shipping", status: "Disabled" },
  ...["Amazon India", "Flipkart", "Myntra", "Meesho", "AJIO", "Nykaa"].map((name) => ({
    name,
    category: "Marketplaces",
    status: "Disabled",
  })),
  ...[
    "Google Analytics",
    "Google Tag Manager",
    "Meta",
    "Google Merchant Center",
    "Email marketing",
  ].map((name) => ({ name, category: "Marketing", status: "Disabled" })),
];
function Integrations() {
  const { configured, session } = useAuth();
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
                {i.name === "Existing SUFISILK database"
                  ? live("Database connection")
                  : i.name === "Storage"
                    ? live("Storage access")
                    : i.status}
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
