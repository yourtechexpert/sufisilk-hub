import { connectionConfig, getSupabase } from "./supabase";

export type Diagnostic = {
  name: string;
  status: "verified" | "blocked" | "unknown";
  detail: string;
};
export type DiagnosticResult = { checkedAt: string; checks: Diagnostic[] };

/** Tables created by the applied foundation and catalogue migrations. */
const FOUNDATION_TABLES = [
  "profiles",
  "roles",
  "role_permissions",
  "user_roles",
  "business_settings",
  "audit_logs",
  "products",
  "product_variations",
  "product_types",
  "suppliers",
  "cms_entries",
] as const;

function withTimeout<T>(p: PromiseLike<T>, ms = 8000): Promise<T> {
  return Promise.race([
    Promise.resolve(p),
    new Promise<T>((_, rej) => setTimeout(() => rej(new Error("timeout")), ms)),
  ]);
}

/** Every status below comes from a live call made in this browser session; nothing is assumed. */
export async function checkInfrastructure(): Promise<DiagnosticResult> {
  const checks: Diagnostic[] = [
    {
      name: "Connection configuration",
      status: connectionConfig.state === "configured" ? "verified" : "blocked",
      detail: connectionConfig.message.replace("; connection verification required", ""),
    },
  ];
  const sb = getSupabase();
  if (!sb) {
    checks.push({ name: "Database connection", status: "blocked", detail: "No browser connection available" });
    return { checkedAt: new Date().toISOString(), checks };
  }
  const run = async (name: string, fn: () => Promise<Diagnostic["status"] | [Diagnostic["status"], string]>, ok: string, bad: string) => {
    try {
      const r = await fn();
      const [status, detail] = Array.isArray(r) ? r : [r, r === "verified" ? ok : bad];
      checks.push({ name, status, detail });
    } catch {
      checks.push({ name, status: "blocked", detail: "Check did not complete" });
    }
  };

  const { data: userData } = await sb.auth.getUser();
  const signedIn = Boolean(userData.user);
  checks.push({
    name: "Staff authentication",
    status: signedIn ? "verified" : "blocked",
    detail: signedIn ? "Session validated by the authentication server" : "Not signed in",
  });

  await run(
    "Database connection",
    async () => ((await withTimeout(sb.from("roles").select("code", { head: true, count: "exact" }))).error ? "blocked" : "verified"),
    "Approved project answered a live query",
    "The database did not answer",
  );
  await run(
    "Foundation table access",
    async () => {
      const results = await Promise.all(
        FOUNDATION_TABLES.map((t) => withTimeout(sb.from(t).select("*", { head: true, count: "exact" }))),
      );
      const missing = FOUNDATION_TABLES.filter((_, i) => results[i]?.error);
      return missing.length
        ? ["blocked", `Unreachable: ${missing.join(", ")}`]
        : ["verified", `${FOUNDATION_TABLES.length} foundation tables reachable`];
    },
    "",
    "",
  );
  await run(
    "Staff profile and role",
    async () => {
      const { data, error } = await withTimeout(sb.rpc("get_my_staff"));
      if (error || !data) return ["blocked", "No active staff profile returned"];
      const d = data as { role?: string; status?: string; permissions?: unknown[] };
      return [d.status === "active" ? "verified" : "blocked", `Role ${d.role ?? "none"} · ${d.status ?? "unknown"} · ${Array.isArray(d.permissions) ? d.permissions.length : 0} permissions`];
    },
    "",
    "",
  );
  await run(
    "Permission functions",
    async () => {
      const { data, error } = await withTimeout(sb.rpc("has_permission", { p_permission: "settings.view" }));
      return error ? "blocked" : [data ? "verified" : "blocked", data ? "Database confirmed settings.view" : "Database denied settings.view"];
    },
    "",
    "",
  );
  await run(
    "Authorized audit access",
    async () => {
      const { error } = await withTimeout(sb.from("audit_logs").select("id").limit(1));
      return error ? ["blocked", "Authorized read refused"] : ["verified", "Authorized audit read allowed; negative-access security tests are separate"];
    },
    "",
    "",
  );
  await run(
    "Storage access",
    async () => {
      const { data, error } = await withTimeout(sb.storage.listBuckets());
      if (error) return ["blocked", "Storage did not answer"];
      return data.length ? ["verified", `${data.length} bucket(s) visible`] : ["unknown", "Reachable · no buckets created yet"];
    },
    "",
    "",
  );
  await run("Background jobs", async () => {
    const { data, error } = await withTimeout(sb.from("automation_runs").select("status,finished_at").order("created_at", { ascending: false }).limit(5));
    if (error) return ["blocked", "Automation history unavailable or restricted"];
    if (data.some(r => r.status === "failed")) return ["blocked", "Recent automation failure; review Automation Centre"];
    if (data.some(r => r.status === "succeeded")) return ["verified", "Recent successful database job recorded; see execution history"];
    return ["unknown", "Queue reachable; successful execution not yet observed"];
  }, "", "");
  checks.push(
    { name: "Database backups", status: "unknown", detail: "Plan and retention are visible only in the Supabase dashboard" },
  );
  return { checkedAt: new Date().toISOString(), checks };
}
