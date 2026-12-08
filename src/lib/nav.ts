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
    | "/admin/business" | "/admin/automation"
    | "/reports/gst" | "/reports/sales" | "/reports/products" | "/reports/customers" | "/reports/channels" | "/reports/inventory"
    | "/sales/support" | "/catalog/artwork" | "/purchasing/catalogue" | "/purchasing/purchase-requests" | "/channels/mappings" | "/marketing/email"
    | "/catalog/products"
    | "/purchasing/suppliers"
    | "/website/content"
    | "/inventory/printing" | "/inventory/low-stock" | "/channels/listings"
    | "/manufacturing/materials" | "/manufacturing/fragrance-oils" | "/manufacturing/bottles-and-packaging" | "/manufacturing/manufacturing-costs"
    | "/website/media"
    | "/sales/customers" | "/inventory/warehouses" | "/inventory/stock" | "/inventory/movements" | "/purchasing/quotations" | "/purchasing/orders" | "/finance/expenses" | "/catalog/variations" | "/catalog/channel-prices" | "/manufacturing/formulations" | "/manufacturing/batches" | "/sales/orders" | "/reports/overview" | "/inventory/finished" | "/catalog/publication" | "/purchasing/comparison" | "/purchasing/requests" | "/purchasing/reconciliation" | "/inventory/trace" | "/catalog/tools" | "/purchasing/history" | "/sales/documents" | "/sales/aftercare" | "/finance/summary";
  phase?: string;
  permission?: Permission;
  requires?: readonly Permission[];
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
      {title:"Orders",slug:"orders",to:"/sales/orders",permission:"orders.view"},
      {title:"Customers",slug:"customers",to:"/sales/customers",permission:"customers.view"},
      {title:"Customer support",slug:"support",to:"/sales/support",permission:"customers.manage"},
      {title:"Returns, RTO and COD",slug:"returns-and-refunds",to:"/sales/aftercare",permission:"orders.view"},
      {title:"Invoices and documents",slug:"invoices",to:"/sales/documents",permission:"orders.view"},
    ],
  },
  {
    title: "Catalog",
    slug: "catalog",
    icon: Package,
    items: [
      "Packaging and artwork",
      "All products",
      "Add product",
      "Variations",
      "Publication controls",
      "Enrichment and bulk tools",
      "Categories",
      "Collections",
      "Fragrance families",
      "Fragrance notes",
      "Attributes",
      "Bundles and gift sets",
    ].map<NavItem>((t) => t === "Add product" ? {title:t,slug:"add-product",to:"/catalog/products",permission:"catalog.create"} : ["Categories","Collections","Fragrance families","Fragrance notes","Attributes"].includes(t) ? {title:t,slug:f(t,"").slug,to:"/catalog/tools",permission:"catalog.view"} : t === "Packaging and artwork" ? {title:t,slug:"packaging-and-artwork",to:"/catalog/artwork",permission:"catalog.edit"} : t === "Enrichment and bulk tools" ? {title:t,slug:"enrichment-and-bulk-tools",to:"/catalog/tools",permission:"catalog.view"} : t === "All products" ? { title: t, slug: "all-products", to: "/catalog/products", permission: "catalog.view" } : t === "Publication controls" ? {title:t,slug:"publication-controls",to:"/catalog/publication",permission:"catalog.view"} : t === "Variations" ? {title:t,slug:"variations",to:"/catalog/variations",permission:"catalog.view"} : f(t, "Phase 5B")).concat([{title:"Channel prices",slug:"channel-prices",to:"/catalog/channel-prices",permission:"catalog.view"} as NavItem]),
  },
  {
    title: "Inventory",
    slug: "inventory",
    icon: Boxes,
    items: [
      "Stock overview",
      "Finished stock",
      "Warehouses",
      "Stock movements",
      "Stock adjustments",
      "Material lots and counts",
      "Batches",
      "Low-stock alerts",
    ].map<NavItem>((t) => t === "Low-stock alerts" ? {title:t,slug:"low-stock-alerts",to:"/inventory/low-stock",permission:"inventory.view"} : t === "Stock adjustments" ? {title:t,slug:"stock-adjustments",to:"/inventory/stock",permission:"inventory.manage"} : t === "Batches" ? {title:t,slug:"batches",to:"/manufacturing/batches",permission:"manufacturing.manage"} : t === "Material lots and counts" ? {title:t,slug:"material-lots-and-counts",to:"/inventory/trace",permission:"inventory.view"} : t === "Finished stock" ? {title:t,slug:"finished-stock",to:"/inventory/finished",permission:"inventory.view"} : t === "Warehouses" ? {title:t,slug:"warehouses",to:"/inventory/warehouses",permission:"inventory.view"} : t === "Stock overview" ? {title:t,slug:"stock-overview",to:"/inventory/stock",permission:"inventory.view"} : t === "Stock movements" ? {title:t,slug:"stock-movements",to:"/inventory/movements",permission:"inventory.view"} : f(t, "Phase 5B")).concat([{ title: "Barcode & printing", slug: "printing", to: "/inventory/printing", permission: "inventory.print" }]),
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
    ].map((t) => t === "Fragrance oils" ? {title:t,slug:"fragrance-oils",to:"/manufacturing/fragrance-oils",permission:"inventory.view"} : t === "Bottles and packaging" ? {title:t,slug:"bottles-and-packaging",to:"/manufacturing/bottles-and-packaging",permission:"inventory.view"} : t === "Manufacturing costs" ? {title:t,slug:"manufacturing-costs",to:"/manufacturing/manufacturing-costs",permission:"manufacturing.costs.view"} : t === "Raw materials" ? { title: t, slug: "raw-materials", to: "/manufacturing/materials", permission: "inventory.view" } : t === "Product formulations" ? {title:t,slug:"product-formulations",to:"/manufacturing/formulations",permission:"manufacturing.manage"} : t === "Production batches" ? {title:t,slug:"production-batches",to:"/manufacturing/batches",permission:"manufacturing.manage"} : f(t, "Phase 5B")),
  },
  {
    title: "Purchasing",
    slug: "purchasing",
    icon: Truck,
    items: ["Supplier catalogue", "Purchase requests", "Suppliers", "Supplier quotations", "Quotation requests", "Supplier price history", "Supplier price comparison", "Purchase orders", "Purchasing reconciliation"].map((t) =>
      t === "Supplier catalogue" ? {title:t,slug:"supplier-catalogue",to:"/purchasing/catalogue",permission:"suppliers.manage"} : t === "Purchase requests" ? {title:t,slug:"purchase-requests",to:"/purchasing/purchase-requests",permission:"suppliers.manage"} : t === "Supplier price history" ? {title:t,slug:"supplier-price-history",to:"/purchasing/history",permission:"suppliers.view"} : t === "Quotation requests" ? {title:t,slug:"quotation-requests",to:"/purchasing/requests",permission:"suppliers.view"} : t === "Purchasing reconciliation" ? {title:t,slug:"purchasing-reconciliation",to:"/purchasing/reconciliation",permission:"suppliers.view"} : t === "Suppliers" ? { title: t, slug: "suppliers", to: "/purchasing/suppliers", permission: "suppliers.view" } : t === "Supplier price comparison" ? {title:t,slug:"supplier-price-comparison",to:"/purchasing/comparison",permission:"suppliers.view"} : t === "Purchase orders" ? {title:t,slug:"purchase-orders",to:"/purchasing/orders",permission:"suppliers.view"} : t === "Supplier quotations" ? {title:t,slug:"supplier-quotations",to:"/purchasing/quotations",permission:"suppliers.view"} : f(t, "Phase 5B"),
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
    ].map((t) => ["Pages","Homepage","Navigation","Mega menu","Announcement bar","Footer","Journal","FAQs","Policies"].includes(t) ? {title:t,slug:f(t,"").slug,to:"/website/content",permission:"content.manage"} : t === "Media Library" ? { title: t, slug: "media-library", to: "/website/media", permission: "content.manage" } : f(t, "Phase 5B")),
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
      {title:"Email Studio",slug:"email-studio",to:"/marketing/email",permission:"marketing.manage"},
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
      {title:"Channel mapping drafts",slug:"channel-mappings",to:"/channels/mappings",permission:"channels.manage"},
      {title:"Product listings",slug:"product-listings",to:"/channels/listings",permission:"catalog.view"} as NavItem,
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
      {title:"Expenses",slug:"expenses",to:"/finance/expenses",permission:"finance.view"},
      {title:"GST preparation reports",slug:"gst",to:"/reports/gst",permission:"finance.view"},
      f("Marketplace settlements", "Phase 6"),
      f("Profitability", "Phase 6"),
      {title:"Recorded finance summary",slug:"financial-reports",to:"/finance/summary",permission:"finance.view"},
    ],
  },
  {
    title: "Reports",
    slug: "reports",
    icon: BarChart3,
    items: [
      "Business reports",
      "Sales reports",
      "Product reports",
      "Inventory reports",
      "Customer reports",
      "Channel reports",
    ].map((t) => t === "Business reports" ? {title:t,slug:"business-reports",to:"/reports/overview",permission:"reports.view"} : {title:t,slug:f(t,"").slug,to:({"Sales reports":"/reports/sales","Product reports":"/reports/products","Inventory reports":"/reports/inventory","Customer reports":"/reports/customers","Channel reports":"/reports/channels"} as const)[t as "Sales reports"|"Product reports"|"Inventory reports"|"Customer reports"|"Channel reports"],permission:"reports.view",requires:t==="Inventory reports"?["inventory.view"]:t==="Customer reports"?["orders.view","customers.view"]:["orders.view"]}),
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
      { title: "Official business and GST", slug: "official-business", to: "/admin/business", permission: "settings.view" },
      { title: "Automation Centre", slug: "automation", to: "/admin/automation", permission: "settings.view" },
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
      return !configured || (staff?.status === "active" && (!permission || can(staff, permission)) && (item.requires??[]).every(p=>can(staff,p)));
    }),
  })).filter((group) => group.items.length > 0);
}
