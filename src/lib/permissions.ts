/**
 * Staff roles and permissions for SUFISILK Business Hub.
 * This file mirrors the database seed in database/migrations — the database
 * (RLS + has_permission()) is the authority; this copy only drives the UI.
 */
export const ROLES = [
  "super_admin",
  "administrator",
  "product_manager",
  "inventory_manager",
  "production_manager",
  "procurement_manager",
  "order_manager",
  "marketplace_manager",
  "content_manager",
  "content_editor",
  "seo_manager",
  "marketing_manager",
  "finance_manager",
  "customer_support",
  "viewer",
] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  super_admin: "Super Admin",
  administrator: "Administrator",
  product_manager: "Product Manager",
  inventory_manager: "Inventory Manager",
  production_manager: "Production Manager",
  procurement_manager: "Procurement Manager",
  order_manager: "Order Manager",
  marketplace_manager: "Marketplace Manager",
  content_manager: "Content Manager (legacy)",
  content_editor: "Content Editor",
  seo_manager: "SEO Manager",
  marketing_manager: "Marketing Manager",
  finance_manager: "Finance Manager",
  customer_support: "Customer Support",
  viewer: "Viewer",
};

export const PERMISSIONS = [
  "dashboard.view",
  "activity.view",
  "orders.view",
  "orders.manage",
  "customers.view",
  "customers.manage",
  "catalog.view",
  "catalog.manage",
  "inventory.view",
  "inventory.manage",
  "manufacturing.view",
  "manufacturing.costs.view",
  "manufacturing.manage",
  "suppliers.view",
  "suppliers.manage",
  "content.manage",
  "marketing.manage",
  "channels.manage",
  "finance.view",
  "finance.manage",
  "reports.view",
  "staff.view",
  "staff.manage",
  "roles.manage",
  "audit.view",
  "settings.view",
  "settings.manage",
  "catalog.create", "catalog.edit", "catalog.archive", "catalog.publish", "catalog.export", "catalog.import",
  "inventory.adjust", "inventory.print", "suppliers.create", "suppliers.edit", "content.publish",
] as const;
export type Permission = (typeof PERMISSIONS)[number];

const ALL: readonly Permission[] = PERMISSIONS;

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  super_admin: ALL,
  administrator: PERMISSIONS.filter((p) => p !== "roles.manage"),
  product_manager: ["dashboard.view", "catalog.view", "catalog.manage", "inventory.view", "reports.view", "catalog.create", "catalog.edit", "catalog.archive", "catalog.export", "catalog.import"],
  inventory_manager: [
    "dashboard.view",
    "catalog.view",
    "inventory.view",
    "inventory.manage",
    "manufacturing.view",
    "suppliers.view",
    "reports.view",
    "inventory.adjust", "inventory.print",
  ],
  production_manager: ["dashboard.view", "catalog.view", "inventory.view", "manufacturing.view", "manufacturing.manage", "manufacturing.costs.view", "inventory.print"],
  procurement_manager: ["dashboard.view", "suppliers.view", "suppliers.manage", "suppliers.create", "suppliers.edit", "inventory.view", "reports.view"],
  order_manager: ["dashboard.view", "orders.view", "orders.manage", "customers.view", "inventory.view"],
  marketplace_manager: ["dashboard.view", "catalog.view", "channels.manage", "inventory.view"],
  content_manager: ["dashboard.view", "catalog.view", "content.manage"],
  content_editor: ["dashboard.view", "catalog.view", "content.manage"],
  seo_manager: ["dashboard.view", "catalog.view", "content.manage"],
  marketing_manager: ["dashboard.view", "catalog.view", "customers.view", "marketing.manage", "reports.view"],
  finance_manager: [
    "dashboard.view",
    "orders.view",
    "finance.view",
    "finance.manage",
    "manufacturing.costs.view",
    "suppliers.view",
    "reports.view",
  ],
  customer_support: ["dashboard.view", "orders.view", "customers.view", "customers.manage", "catalog.view"],
  viewer: ["dashboard.view"],
};

export type StaffStatus = "invited" | "active" | "suspended" | "deactivated";

/** Only active staff get any permission; an unknown role gets none. */
export function can(
  staff: { role: Role | null; status: StaffStatus; permissions?: readonly string[] } | null,
  permission: Permission,
): boolean {
  if (!staff || staff.status !== "active") return false;
  if (staff.permissions) return staff.permissions.includes(permission);
  if (!staff.role) return false;
  const list = ROLE_PERMISSIONS[staff.role] as readonly Permission[] | undefined;
  return list?.includes(permission) ?? false;
}

/** Mandatory product sizes (business rule). */
export const PRODUCT_SIZES = {
  perfume: ["50 ML", "100 ML"],
  attar: ["3 ML", "6 ML", "12 ML"],
} as const;
