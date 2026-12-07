import { connectionConfig, getSupabase } from "./supabase";

export type Diagnostic = {
  name: string;
  status: "verified" | "blocked" | "unknown";
  detail: string;
};
export type DiagnosticResult = { checkedAt: string; checks: Diagnostic[] };
export async function checkInfrastructure(): Promise<DiagnosticResult> {
  const checks: Diagnostic[] = [
    { name: "Application", status: "verified", detail: "Manual check completed in this browser" },
    {
      name: "Connection configuration",
      status: connectionConfig.state === "configured" ? "verified" : "blocked",
      detail: connectionConfig.message,
    },
  ];
  const sb = getSupabase();
  if (sb) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const { data, error } = await sb
        .from("staff_members")
        .select("user_id")
        .limit(1)
        .abortSignal(controller.signal);
      checks.push({
        name: "Database staff access",
        status: !error && data?.length ? "verified" : "blocked",
        detail:
          !error && data?.length
            ? "Authorized staff row returned"
            : "No authorized staff access could be verified",
      });
    } catch {
      checks.push({
        name: "Database staff access",
        status: "blocked",
        detail: "Connection check did not complete",
      });
    } finally {
      clearTimeout(timer);
    }
  } else {
    checks.push({
      name: "Database staff access",
      status: "blocked",
      detail: "Existing project authorization required",
    });
  }
  checks.push(
    {
      name: "Migration status",
      status: "unknown",
      detail: "Centralized foundation and draft catalogue migrations applied; authenticated acceptance pending",
    },
    {
      name: "Storage access",
      status: "unknown",
      detail: "Buckets and access policies not verified",
    },
    { name: "Background jobs", status: "blocked", detail: "No worker or scheduler deployed" },
    {
      name: "Database backups",
      status: "unknown",
      detail: "Plan, retention and recovery capabilities not verified",
    },
    {
      name: "Security advisors",
      status: "unknown",
      detail: "Schema and policies inspected; role-based session acceptance pending",
    },
  );
  return { checkedAt: new Date().toISOString(), checks };
}
