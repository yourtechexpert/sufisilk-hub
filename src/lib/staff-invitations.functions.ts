import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { invitationAllowed, invitationSchema } from "./staff-invitations";
import { resetDestination } from "./validation";

export const inviteStaff = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => invitationSchema.parse(input))
  .handler(async ({ context, data }) => {
    const manage = await context.supabase.rpc("has_permission", { p_permission: "staff.manage" });
    const roles = await context.supabase.rpc("has_permission", { p_permission: "roles.manage" });
    if (manage.error || roles.error || !invitationAllowed(manage.data === true, roles.data === true, data.role)) throw new Error("Not authorized to invite this role");
    const origin = getRequest().headers.get("origin") ?? "";
    const redirectTo = resetDestination(origin);
    if (!redirectTo) throw new Error("Invitation recovery destination is not configured for this domain");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: invitation, error } = await supabaseAdmin.auth.admin.inviteUserByEmail(data.email, { redirectTo });
    if (error || !invitation.user) throw new Error("Invitation could not be sent. Check whether the account already exists and whether email delivery is configured.");
    const registered = await context.supabase.rpc("register_staff_invitation", { p_user_id: invitation.user.id, p_role: data.role });
    if (registered.error) return { registered: false, message: "Invitation sent, but staff access was not assigned. The account remains blocked; an administrator must review it." };
    return { registered: true, message: "Invitation sent. Email verification and staff activation are still required." };
  });