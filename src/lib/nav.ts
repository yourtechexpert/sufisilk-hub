import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Boxes,
  FlaskConical,
  Truck,
  Globe,
  Megaphone,
  Store,
  IndianRupee,
  BarChart3,
  ShieldCheck,
} from "lucide-react";
import { can, type Permission, type Role, type StaffStatus } from "./permissions";

export type NavItem = {
  title: string;
  slug: string;
  /** Built route for Phase 5A items; future items open the "not yet available" page. */
  to?:
    | "/dashboard"
    | "/activity"
    | "/notifications"
    | "/settings"
    | "/admin/staff"
    | "/admin/roles"
    | "/profile"
    | "/admin/health"
    | "/admin/integrations"
    | "/admin/security"
    | "/admin/backup"
    | "/admin/imports"
    | "/catalog/products"
    | "/purchasing/suppliers"
    | "/website/content"
    | "/inventory/printing"
    | "/manufacturing/materials"
    | "/website/media";
  phase?: string;
  permission?: Permission;
};
export type NavGroup = { title: string; slug: string; icon: LucideIcon; items: NavItem[] };

const f = (title: string, phase: string): NavItem => ({
  title,
  slug: title
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, ""),
  phase,
});

export const NAV: NavGroup[] = [
  {
    title: "Overview",
    slug: "overview",
    icon: LayoutDashboard,
    items: [
      { title: "Dashboard", slug: "dashboard", to: "/dashboard", permission: "dashboard.view" },
      { title: "Activity", slug: "activity", to: "/activity", permission: "audit.view" },
      { title: "Notifications", slug: "notifications", to: "/notifications" },
    ],
  },
  {
    title: "Sales",
    slug: "sales",
    icon: ShoppingBag,
    items: [
      f("Orders", "Phase 6"),
      f("Customers", "Phase 6"),
      f("Returns and refunds", "Phase 6"),
      f("Invoices", "Phase 6"),
    ],
  },
  {
    title: "Catalog",
    slug: "catalog",
    icon: Package,
    items: [
      "All products",
      "Add product",
      "Variations",
      "Categories",
      "Collections",
      "Fragrance families",
      "Fragrance notes",
      "Attributes",
      "Bundles and gift sets",
    ].map((t) => t === "All products" ? { title: t, slug: "all-products", to: "/catalog/products", permission: "catalog.view" } : f(t, "Phase 5B")),
  },
  {
    title: "Inventory",
    slug: "inventory",
    icon: Boxes,
    items: [
      "Stock overview",
      "Warehouses",
      "Stock movements",
      "Stock adjustments",
      "Batches",
      "Low-stock alerts",
    ].map((t) => f(t, "Phase 5B")).concat([{ title: "Barcode & printing", slug: "printing", to: "/inventory/printing", permission: "inventory.view" }]),
  },
  {
    title: "Manufacturing",
    slug: "manufacturing",
    icon: FlaskConical,
    items: [
      "Raw materials",
      "Fragrance oils",
      "Bottles and packaging",
      "Product formulations",
      "Production batches",
      "Manufacturing costs",
    ].map((t) => t === "Raw materials" ? { title: t, slug: "raw-materials", to: "/manufacturing/materials", permission: "inventory.view" } : f(t, "Phase 5B")),
  },
  {
    title: "Purchasing",
    slug: "purchasing",
    icon: Truck,
    items: ["Suppliers", "Purchase orders", "Purchase records", "Supplier payments"].map((t) =>
      t === "Suppliers" ? { title: t, slug: "suppliers", to: "/purchasing/suppliers", permission: "suppliers.view" } : f(t, "Phase 5B"),
    ),
  },
  {
    title: "Website",
    slug: "website",
    icon: Globe,
    items: [
      "Homepage",
      "Pages",
      "Navigation",
      "Mega menu",
      "Announcement bar",
      "Footer",
      "Journal",
      "FAQs",
      "Policies",
      "Media Library",
      "Branding",
      "SEO",
    ].map((t) => t === "Pages" ? { title: t, slug: "pages", to: "/website/content", permission: "content.manage" } : t === "Media Library" ? { title: t, slug: "media-library", to: "/website/media", permission: "content.manage" } : f(t, "Phase 5B")),
  },
  {
    title: "Marketing",
    slug: "marketing",
    icon: Megaphone,
    items: [
      f("Promotions", "Phase 6"),
      f("Coupons", "Phase 6"),
      f("Gift offers", "Phase 6"),
      f("Product recommendations", "Phase 6"),
      f("Fragrance Finder", "Phase 5B"),
      f("Email campaigns", "Phase 6"),
      f("Customer engagement", "Phase 6"),
    ],
  },
  {
    title: "Sales Channels",
    slug: "channels",
    icon: Store,
    items: [
      f("SUFISILK Storefront", "Phase 5B"),
      ...["Amazon India", "Flipkart", "Myntra", "Meesho", "AJIO", "Nykaa"].map((t) =>
        f(t, "Phase 6"),
      ),
      f("Product listings", "Phase 6"),
      f("Channel inventory", "Phase 6"),
      f("Synchronization logs", "Phase 6"),
    ],
  },
  {
    title: "Finance",
    slug: "finance",
    icon: IndianRupee,
    items: [
      f("Revenue", "Phase 6"),
      f("Expenses", "Phase 6"),
      f("GST", "Phase 6"),
      f("Marketplace settlements", "Phase 6"),
      f("Profitability", "Phase 6"),
      f("Financial reports", "Phase 6"),
    ],
  },
  {
    title: "Reports",
    slug: "reports",
    icon: BarChart3,
    items: [
      "Sales reports",
      "Product reports",
      "Inventory reports",
      "Customer reports",
      "Channel reports",
    ].map((t) => f(t, "Phase 6")),
  },
  {
    title: "Administration",
    slug: "admin",
    icon: ShieldCheck,
    items: [
      { title: "Staff", slug: "staff", to: "/admin/staff", permission: "staff.view" },
      {
        title: "Roles and permissions",
        slug: "roles",
        to: "/admin/roles",
        permission: "staff.view",
      },
      {
        title: "Integration Center",
        slug: "integrations",
        to: "/admin/integrations",
        permission: "settings.view",
      },
      { title: "Activity logs", slug: "activity-logs", to: "/activity", permission: "audit.view" },
      { title: "System settings", slug: "settings", to: "/settings", permission: "settings.view" },
      { title: "System health", slug: "health", to: "/admin/health", permission: "settings.view" },
      {
        title: "Security Center",
        slug: "security",
        to: "/admin/security",
        permission: "settings.view",
      },
      {
        title: "Backup and recovery",
        slug: "backup",
        to: "/admin/backup",
        permission: "settings.view",
      },
      {
        title: "Import validation",
        slug: "imports",
        to: "/admin/imports",
        permission: "staff.manage",
      },
      { title: "Your profile", slug: "profile", to: "/profile" },
    ],
  },
];

export function findNav(section: string, page: string) {
  const group = NAV.find((g) => g.slug === section);
  const item = group?.items.find((i) => i.slug === page);
  return group && item ? { group, item } : null;
}

const GROUP_PERMISSION: Record<string, Permission> = {
  sales: "orders.view",
  catalog: "catalog.view",
  inventory: "inventory.view",
  manufacturing: "manufacturing.view",
  purchasing: "suppliers.view",
  website: "content.manage",
  marketing: "marketing.manage",
  channels: "channels.manage",
  finance: "finance.view",
  reports: "reports.view",
};
export function navPermission(group: NavGroup, item: NavItem): Permission | undefined {
  if (group.slug === "manufacturing" && item.slug === "manufacturing-costs")
    return "manufacturing.costs.view";
  return item.permission ?? GROUP_PERMISSION[group.slug];
}
/** Setup mode exposes static navigation, never business data or write access. */
export function visibleNav(
  staff: { role: Role | null; status: StaffStatus } | null,
  configured: boolean,
): NavGroup[] {
  return NAV.map((group) => ({
    ...group,
    items: group.items.filter((item) => {
      const permission = navPermission(group, item);
      return !configured || (staff?.status === "active" && (!permission || can(staff, permission)));
    }),
  })).filter((group) => group.items.length > 0);
}
