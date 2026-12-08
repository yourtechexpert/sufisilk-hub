import { describe, expect, it, vi } from "vitest";
import { materialSchema, recordInput } from "@/lib/core-records";

const ok = { name: "Oud oil", category: "fragrance_oil", unit: "g", reorder_level: "250.5", notes: "" };
describe("raw material register", () => {
  it("accepts listed categories and units", () => expect(materialSchema.safeParse(ok).success).toBe(true));
  it("rejects unknown units instead of converting weight and volume", () =>
    expect(materialSchema.safeParse({ ...ok, unit: "ounce" }).success).toBe(false));
  it("rejects non-numeric or over-precise reorder levels", () => {
    expect(materialSchema.safeParse({ ...ok, reorder_level: "abc" }).success).toBe(false);
    expect(materialSchema.safeParse({ ...ok, reorder_level: "1.2345" }).success).toBe(false);
  });
  it("routes through the shared record input", () =>
    expect(recordInput.safeParse({ kind: "materials", record: ok }).success).toBe(true));
});

describe("live system health checks", () => {
  it("reports blocked database checks when no browser connection exists", async () => {
    vi.resetModules();
    vi.doMock("@/lib/supabase", () => ({ connectionConfig: { state: "configured", message: "Configured" }, getSupabase: () => null }));
    const { checkInfrastructure } = await import("@/lib/diagnostics");
    const r = await checkInfrastructure();
    expect(r.checks.find((c) => c.name === "Database connection")?.status).toBe("blocked");
  });
  it("reports missing tables and empty storage honestly", async () => {
    vi.resetModules();
    const q = (error: unknown) => ({ select: () => ({ limit: () => Promise.resolve({ error }), then: (f: (v: unknown) => unknown) => Promise.resolve({ error }).then(f) }) });
    const sb = {
      auth: { getUser: async () => ({ data: { user: { id: "u" } } }) },
      from: (t: string) => q(t === "suppliers" ? { message: "x" } : null),
      rpc: async (n: string) => ({ data: n === "get_my_staff" ? { role: "super_admin", status: "active", permissions: ["a"] } : true, error: null }),
      storage: { listBuckets: async () => ({ data: [], error: null }) },
    };
    vi.doMock("@/lib/supabase", () => ({ connectionConfig: { state: "configured", message: "Configured" }, getSupabase: () => sb }));
    const { checkInfrastructure } = await import("@/lib/diagnostics");
    const by = Object.fromEntries((await checkInfrastructure()).checks.map((c) => [c.name, c]));
    expect(by["Staff authentication"]?.status).toBe("verified");
    expect(by["Foundation table access"]?.status).toBe("blocked");
    expect(by["Foundation table access"]?.detail).toContain("suppliers");
    expect(by["Staff profile and role"]?.status).toBe("verified");
    expect(by["Storage access"]?.status).toBe("unknown");
  });
});
