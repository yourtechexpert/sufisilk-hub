export const EXPECTED_PROJECT_REF = "pbgenliimnwzltvdzirt";
export type ConnectionConfig = {
  state: "not_configured" | "invalid" | "configured";
  message: string;
};

/** Configuration is not proof of connectivity, authentication or applied migrations. */
export function validateConnection(
  url: string | undefined,
  key: string | undefined,
): ConnectionConfig {
  if (!url && !key) return { state: "not_configured", message: "Awaiting authorization" };
  if (!url || !key) return { state: "invalid", message: "Incomplete connection configuration" };
  try {
    const parsed = new URL(url);
    if (
      parsed.origin !== `https://${EXPECTED_PROJECT_REF}.supabase.co` ||
      parsed.pathname !== "/" ||
      parsed.search ||
      parsed.hash ||
      parsed.username ||
      parsed.password
    ) {
      return { state: "invalid", message: "Configuration does not match the approved project" };
    }
    const publishable = key.startsWith("sb_publishable_") && key.length > 20;
    let legacyAnon = false;
    const payload = key.split(".")[1];
    if (payload) {
      try {
        const claims: unknown = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
        legacyAnon =
          typeof claims === "object" &&
          claims !== null &&
          "role" in claims &&
          claims.role === "anon";
      } catch {
        /* Invalid or privileged values fail closed. */
      }
    }
    if (!publishable && !legacyAnon)
      return { state: "invalid", message: "A browser-safe publishable key is required" };
    return { state: "configured", message: "Configured; connection verification required" };
  } catch {
    return { state: "invalid", message: "Invalid connection configuration" };
  }
}
