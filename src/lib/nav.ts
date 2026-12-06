import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard, ShoppingBag, Package, Boxes, FlaskConical, Truck, Globe,
  Megaphone, Store, IndianRupee, BarChart3, ShieldCheck,
} from "lucide-react";
import type { Permission } from "./permissions";

export type NavItem = {
  title: string;
  slug: string;
  /** Built route for Phase 5A items; future items open the "not yet available" page. */
  to?: "/dashboard" | "/activity" | "/notifications" | "/settings" | "/admin/staff" | "/admin/roles";
  phase?: string;
  permission?: Permission;
};
export type NavGroup = { title: string; slug: string; icon: LucideIcon; items: NavItem[] };

const f = (title: string, phase: string): NavItem => ({
  title,
  slug: title.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
  phase,
});

export const NAV: NavGroup[] = [
  {
    title: "Overview", slug: "overview", icon: LayoutDashboard,
    items: [
      { title: "Dashboard", slug: "dashboard", to: "/dashboard", permission: "dashboard.view" },
      { title: "Activity", slug: "activity", to: "/activity", permission: "audit.view" },
      { title: "Notifications", slug: "notifications", to: "/notifications" },
    ],
  },
  { title: "Sales", slug: "sales", icon: ShoppingBag, items: [f("Orders", "Phase 6"), f("Customers", "Phase 7"), f("Returns and refunds", "Phase 6"), f("Invoices", "Phase 6")] },
  {
    title: "Catalog", slug: "catalog", icon: Package,
    items: ["All products", "Add product", "Variations", "Categories", "Collections", "Fragrance families", "Fragrance notes", "Attributes", "Bundles and gift sets"].map((t) => f(t, "Phase 5B")),
  },
  { title: "Inventory", slug: "inventory", icon: Boxes, items: ["Stock overview", "Warehouses", "Stock movements", "Stock adjustments", "Batches", "Low-stock alerts"].map((t) => f(t, "Phase 5B")) },
  { title: "Manufacturing", slug: "manufacturing", icon: FlaskConical, items: ["Raw materials", "Fragrance oils", "Bottles and packaging", "Product formulations", "Production batches", "Manufacturing costs"].map((t) => f(t, "Phase 5B")) },
  { title: "Purchasing", slug: "purchasing", icon: Truck, items: ["Suppliers", "Purchase orders", "Purchase records", "Supplier payments"].map((t) => f(t, "Phase 5B")) },
  { title: "Website", slug: "website", icon: Globe, items: ["Homepage", "Pages", "Navigation", "Mega menu", "Announcement bar", "Footer", "Journal", "FAQs", "Policies", "Media Library", "Branding", "SEO"].map((t) => f(t, "Phase 5B")) },
  {
    title: "Marketing", slug: "marketing", icon: Megaphone,
    items: [f("Promotions", "Phase 5B"), f("Coupons", "Phase 5B"), f("Gift offers", "Phase 7"), f("Product recommendations", "Phase 7"), f("Fragrance Finder", "Phase 7"), f("Email campaigns", "Phase 7"), f("Customer engagement", "Phase 7")],
  },
  {
    title: "Sales Channels", slug: "channels", icon: Store,
    items: [f("SUFISILK Storefront", "Phase 5C"), ...["Amazon India", "Flipkart", "Myntra", "Meesho", "AJIO", "Nykaa"].map((t) => f(t, "Phase 7B")), f("Product listings", "Phase 5D"), f("Channel inventory", "Phase 5D"), f("Synchronization logs", "Phase 5D")],
  },
  { title: "Finance", slug: "finance", icon: IndianRupee, items: [f("Revenue", "Phase 6"), f("Expenses", "Phase 6"), f("GST", "Phase 6"), f("Marketplace settlements", "Phase 7B"), f("Profitability", "Phase 6"), f("Financial reports", "Phase 6")] },
  { title: "Reports", slug: "reports", icon: BarChart3, items: ["Sales reports", "Product reports", "Inventory reports", "Customer reports", "Channel reports"].map((t) => f(t, "Phase 7")) },
  {
    title: "Administration", slug: "admin", icon: ShieldCheck,
    items: [
      { title: "Staff", slug: "staff", to: "/admin/staff", permission: "staff.view" },
      { title: "Roles and permissions", slug: "roles", to: "/admin/roles", permission: "staff.view" },
      f("Integrations", "Phase 5D"),
      { title: "Activity logs", slug: "activity-logs", to: "/activity", permission: "audit.view" },
      { title: "System settings", slug: "settings", to: "/settings", permission: "settings.view" },
      f("Security", "Phase 8"),
      f("Backup and recovery", "Phase 8"),
    ],
  },
];

export function findNav(section: string, page: string) {
  const group = NAV.find((g) => g.slug === section);
  const item = group?.items.find((i) => i.slug === page);
  return group && item ? { group, item } : null;
}
