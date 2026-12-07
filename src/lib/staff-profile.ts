import { z } from "zod";
import { ROLES } from "./permissions";

const schema = z.object({
  user_id: z.uuid(), email: z.email(), full_name: z.string().nullable(),
  role: z.string().nullable(), status: z.enum(["invited", "active", "suspended", "deactivated"]),
  permissions: z.array(z.string()),
});

export function parseStaffProfile(input: unknown) {
  const parsed = schema.parse(input);
  return { ...parsed, role: ROLES.find((role) => role === parsed.role) ?? null };
}