import { createMiddleware } from "@tanstack/react-start";
import { getSupabase } from "./supabase";

export const attachHubAuth = createMiddleware({ type: "function" }).client(async ({ next }) => {
  const sb = getSupabase();
  const session = sb ? (await sb.auth.getSession()).data.session : null;
  return next({ headers: session ? { Authorization: `Bearer ${session.access_token}` } : {} });
});