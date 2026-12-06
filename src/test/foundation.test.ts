import { describe, expect, it } from "vitest";
import { cn } from "@/lib/utils";
import { validateConnection } from "@/lib/connection-config";
import { parseCsv, validateStaffPreview, createCsv, safeCsvCell } from "@/lib/import-export";
import { imageFileProblem, uniqueImagePath } from "@/lib/file-validation";
import { PRODUCT_SIZES } from "@/lib/permissions";
import { visibleNav } from "@/lib/nav";
import { resetDestination } from "@/lib/validation";
import { indiaDayBoundary, searchTerm } from "@/lib/query-filters";

describe("class utility regression", () => {
  it("normalizes ClassValue input to a string before merging", () => {
    expect(cn("p-2", ["p-4", null], { hidden: false, flex: true }, 123)).toBe("p-4 flex 123");
  });
});
describe("approved connection", () => {
  const key = "sb_publishable_example_not_a_real_key";
  it("accepts only the existing project pbgenliimnwzltvdzirt", () => {
    expect(validateConnection("https://pbgenliimnwzltvdzirt.supabase.co", key).state).toBe(
      "configured",
    );
    expect(validateConnection("https://another-project.supabase.co", key).state).toBe("invalid");
  });
  it("never accepts a secret key as browser configuration", () => {
    expect(
      validateConnection("https://pbgenliimnwzltvdzirt.supabase.co", "sb_secret_example").state,
    ).toBe("invalid");
  });
  it("does not call absent or partial configuration connected", () => {
    expect(validateConnection(undefined, undefined).state).toBe("not_configured");
    expect(validateConnection("https://pbgenliimnwzltvdzirt.supabase.co", undefined).state).toBe(
      "invalid",
    );
  });
});
describe("CSV preflight", () => {
  it("parses quoted commas and multiline content faithfully", () => {
    const p = parseCsv(
      'name,email\r\n"Farooqui, Sarfraz",staff@example.com\r\n"Two\nLines",other@example.com',
    );
    expect(p.rows[0]?.["name"]).toBe("Farooqui, Sarfraz");
    expect(p.rows[1]?.["name"]).toBe("Two\nLines");
  });
  it("reports duplicate email rows without overwriting them", () => {
    const p = parseCsv("name,email\nOne,staff@example.com\nTwo,STAFF@example.com");
    expect(validateStaffPreview(p, { full_name: "name", email: "email" })).toContainEqual({
      row: 3,
      field: "email",
      message: "Duplicate email in this file.",
    });
    expect(p.rows).toHaveLength(2);
  });
  it("validates missing fields and source column mapping", () => {
    expect(
      validateStaffPreview(parseCsv("email\ninvalid"), { full_name: "name", email: "email" }).map(
        (e) => e.field,
      ),
    ).toEqual(["full_name", "full_name", "email"]);
  });
  it("protects CSV exports against formula injection including leading spaces", () => {
    for (const cell of ["=1+1", "+SUM(A1)", "-1", "@cmd", "  =1", "\ttext"])
      expect(safeCsvCell(cell)).toBe(`'${cell}`);
    expect(createCsv(["Name"], [["=1+1"]])).toBe("Name\r\n'=1+1");
    expect(safeCsvCell("ordinary text")).toBe("ordinary text");
  });
});
describe("upload preflight", () => {
  it("rejects executable and SVG uploads", () => {
    expect(
      imageFileProblem({ name: "script.svg", type: "image/svg+xml", size: 100 }),
    ).not.toBeNull();
    expect(imageFileProblem({ name: "script.exe", type: "image/png", size: 100 })).not.toBeNull();
    expect(imageFileProblem({ name: "photo.png", type: "image/png", size: 100 })).toBeNull();
  });
  it("uses unique safe paths rather than the original filename", () => {
    expect(uniqueImagePath("staff-id", "image/png", "unique-id")).toBe("staff-id/unique-id.png");
    expect(() => uniqueImagePath("../staff", "image/png", "id")).toThrow();
  });
});
describe("official bottle sizes", () => {
  it("permits only 50 ML and 100 ML perfumes, never 30 ML", () =>
    expect(PRODUCT_SIZES.perfume).toEqual(["50 ML", "100 ML"]));
  it("permits only 3 ML, 6 ML and 12 ML attars", () =>
    expect(PRODUCT_SIZES.attar).toEqual(["3 ML", "6 ML", "12 ML"]));
});
describe("private navigation", () => {
  it("viewers cannot discover staff, settings or supplier pages through shared navigation/search", () => {
    const nav = visibleNav({ role: "viewer", status: "active" }, true);
    expect(nav.flatMap((g) => g.items).map((i) => i.to)).toEqual([
      "/dashboard",
      "/notifications",
      "/profile",
    ]);
  });
  it("nonstaff and deactivated staff receive no private navigation", () => {
    expect(visibleNav(null, true)).toEqual([]);
    expect(visibleNav({ role: "super_admin", status: "deactivated" }, true)).toEqual([]);
  });
  it("finance staff can discover manufacturing costs without other manufacturing access", () => {
    expect(
      visibleNav({ role: "finance_manager", status: "active" }, true)
        .find((g) => g.slug === "manufacturing")
        ?.items.map((i) => i.slug),
    ).toEqual(["manufacturing-costs"]);
  });
});
describe("safe auth redirects", () => {
  it("uses the approved Hub domain with a fixed password-reset path", () => {
    expect(resetDestination("https://hub.sufisilk.com")).toBe(
      "https://hub.sufisilk.com/reset-password",
    );
  });
  it("rejects arbitrary external destinations and lookalike domains", () => {
    expect(resetDestination("https://evil.example")).toBeNull();
    expect(resetDestination("https://hub.sufisilk.com.evil.example")).toBeNull();
  });
});
describe("query filters", () => {
  it("uses Asia/Kolkata boundaries for audit dates", () => {
    expect(indiaDayBoundary("2026-12-06")).toBe("2026-12-06T00:00:00.000+05:30");
    expect(indiaDayBoundary("2026-12-06", true)).toBe("2026-12-06T23:59:59.999+05:30");
  });
  it("removes filter grammar from remote search without changing actual records", () => {
    expect(searchTerm("staff),role.eq.super_admin%")).toBe("staffrole.eq.super_admin");
  });
});
