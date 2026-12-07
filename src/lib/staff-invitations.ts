import { z } from "zod";
import { ROLES, type Role } from "./permissions";

export const invitationSchema = z.object({ email: z.email(), role: z.enum(ROLES).default("viewer") });
export function invitationAllowed(staffManage: boolean, rolesManage: boolean, role: Role) {
  return staffManage && role !== "super_admin" && (role === "viewer" || rolesManage);
}