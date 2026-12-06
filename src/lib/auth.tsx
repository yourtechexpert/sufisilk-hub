import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { getSupabase, isSupabaseConfigured } from "./supabase";
import type { Role, StaffStatus } from "./permissions";

export type StaffProfile = {
  user_id: string;
  email: string;
  full_name: string | null;
  role: Role | null;
  status: StaffStatus;
};

type AuthState = {
  configured: boolean;
  loading: boolean;
  session: Session | null;
  staff: StaffProfile | null;
  staffError: string | null;
  signIn: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  requestReset: (email: string) => Promise<string | null>;
  updatePassword: (password: string) => Promise<string | null>;
};

const Ctx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [session, setSession] = useState<Session | null>(null);
  const [staff, setStaff] = useState<StaffProfile | null>(null);
  const [staffError, setStaffError] = useState<string | null>(null);

  const loadStaff = useCallback(async (s: Session | null) => {
    const sb = getSupabase();
    if (!sb || !s) {
      setStaff(null);
      return;
    }
    const { data, error } = await sb
      .from("staff_members")
      .select("user_id,email,full_name,role,status")
      .eq("user_id", s.user.id)
      .maybeSingle();
    if (error) {
      setStaffError("Your staff profile could not be loaded.");
      setStaff(null);
    } else {
      setStaffError(null);
      setStaff((data as StaffProfile | null) ?? null);
    }
  }, []);

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) {
      setLoading(false);
      return;
    }
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      // Defer DB call out of the auth callback to avoid deadlocks.
      setTimeout(() => void loadStaff(s), 0);
    });
    void sb.auth.getSession().then(async ({ data }) => {
      setSession(data.session);
      await loadStaff(data.session);
      setLoading(false);
    });
    return () => sub.subscription.unsubscribe();
  }, [loadStaff]);

  const value = useMemo<AuthState>(
    () => ({
      configured: isSupabaseConfigured,
      loading,
      session,
      staff,
      staffError,
      signIn: async (email, password) => {
        const sb = getSupabase();
        if (!sb) return "The database connection is not set up yet.";
        const { error } = await sb.auth.signInWithPassword({ email, password });
        return error ? "Incorrect email or password." : null;
      },
      signOut: async () => {
        await getSupabase()?.auth.signOut();
      },
      requestReset: async (email) => {
        const sb = getSupabase();
        if (!sb) return "The database connection is not set up yet.";
        const { error } = await sb.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        return error ? "We couldn't send the reset email. Try again shortly." : null;
      },
      updatePassword: async (password) => {
        const sb = getSupabase();
        if (!sb) return "The database connection is not set up yet.";
        const { error } = await sb.auth.updateUser({ password });
        return error ? error.message : null;
      },
    }),
    [loading, session, staff, staffError],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be used inside AuthProvider");
  return v;
}
