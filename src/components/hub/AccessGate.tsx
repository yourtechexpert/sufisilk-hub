import type { ReactNode } from "react";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { can, type Permission } from "@/lib/permissions";
import { EmptyState } from "./States";

/** Presentation guard only. The database remains the authority for all private operations. */
export function AccessGate({
  permission,
  children,
}: {
  permission: Permission;
  children: ReactNode;
}) {
  const { configured, staff } = useAuth();
  if (configured && !can(staff, permission))
    return <EmptyState icon={ShieldAlert} title="You don't have permission to view this page" />;
  return children;
}
