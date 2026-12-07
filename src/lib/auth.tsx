import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Session } from "@supabase/supabase-js";
import { useHydrated } from "@tanstack/react-router";
import { getSupabase, isSupabaseConfigured } from "./supabase";
import { useQueryClient } from "@tanstack/react-query";
import { resetDestination } from "./validation";
import type { Role, StaffStatus } from "./permissions";
import { parseStaffProfile } from "./staff-profile";

export type StaffProfile = {
  user_id: string;
  email: string;
  full_name: string | null;
  role: Role | null;
  status: StaffStatus;
  permissions?: string[];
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
  const hydrated = useHydrated();
  const queryClient = useQueryClient();
  const generation = useRef(0);
  const currentUser = useRef<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [staff, setStaff] = useState<StaffProfile | null>(null);
  const [staffError, setStaffError] = useState<string | null>(null);

  const loadStaff = useCallback(async (s: Session | null) => {
    if (s && s.user.id !== currentUser.current) return;
    const request = ++generation.current;
    const sb = getSupabase();
    if (!sb || !s) {
      setStaff(null);
      setStaffError(null);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
      const { data, error } = await sb.rpc("get_my_staff").abortSignal(controller.signal);
      if (request !== generation.current) return;
      setStaffError(error ? "Your staff profile could not be loaded." : null);
      setStaff(error || !data ? null : parseStaffProfile(data));
    } catch {
      if (request === generation.current) {
        setStaff(null);
        setStaffError("Your staff profile could not be loaded.");
      }
    } finally {
      clearTimeout(timer);
      if (request === generation.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) {
      setLoading(false);
      return;
    }
    let active = true;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const { data: sub } = sb.auth.onAuthStateChange((_event, s) => {
      if (!active) return;
      generation.current++;
      if (currentUser.current !== (s?.user.id ?? null)) {
        queryClient.clear();
        setStaff(null);
      }
      currentUser.current = s?.user.id ?? null;
      setSession(s);
      setLoading(Boolean(s));
      const timer = setTimeout(() => {
        timers.delete(timer);
        if (active) void loadStaff(s);
      }, 0);
      timers.add(timer);
    });
    const refresh = () => {
      if (active && document.visibilityState === "visible")
        void sb.auth.getSession().then(({ data }) => {
          if (active) void loadStaff(data.session);
        });
    };
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      active = false;
      generation.current++;
      sub.subscription.unsubscribe();
      timers.forEach(clearTimeout);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [loadStaff, queryClient]);

  const value = useMemo<AuthState>(
    () => ({
      configured: hydrated && isSupabaseConfigured,
      loading: !hydrated || loading,
      session,
      staff,
      staffError,
      signIn: async (email, password) => {
        const sb = getSupabase();
        if (!sb) return "The database connection is not set up yet.";
        try {
          const { error } = await sb.auth.signInWithPassword({ email, password });
          return error ? "Incorrect email or password." : null;
        } catch {
          return "Sign-in is unavailable. Try again shortly.";
        }
      },
      signOut: async () => {
        const sb = getSupabase();
        if (!sb) return;
        await queryClient.cancelQueries();
        queryClient.clear();
        const { error } = await sb.auth.signOut();
        if (error) throw new Error("Sign-out did not complete. Try again.");
        generation.current++;
        currentUser.current = null;
        setStaff(null);
        setSession(null);
        setStaffError(null);
        queryClient.clear();
      },
      requestReset: async (email) => {
        const sb = getSupabase();
        if (!sb) return "The database connection is not set up yet.";
        const redirectTo = resetDestination(window.location.origin);
        if (!redirectTo) return "Password recovery is not configured for this domain.";
        try {
          const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo });
          return error ? "We couldn't send the reset email. Try again shortly." : null;
        } catch {
          return "We couldn't send the reset email. Try again shortly.";
        }
      },
      updatePassword: async (password) => {
        const sb = getSupabase();
        if (!sb) return "The database connection is not set up yet.";
        try {
          const { error } = await sb.auth.updateUser({ password });
          return error ? "The password could not be changed. Sign in again and retry." : null;
        } catch {
          return "The password could not be changed. Try again shortly.";
        }
      },
    }),
    [hydrated, loading, session, staff, staffError, queryClient],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be used inside AuthProvider");
  return v;
}
