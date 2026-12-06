import { describe, expect, it } from "vitest";
import { can, ROLE_PERMISSIONS } from "@/lib/permissions";
import { passwordProblem } from "@/lib/validation";

describe("staff permissions", () => {
  it("super admin can manage roles", () => {
    expect(can({ role: "super_admin", status: "active" }, "roles.manage")).toBe(true);
  });
  it("administrator cannot manage roles", () => {
    expect(can({ role: "administrator", status: "active" }, "roles.manage")).toBe(false);
  });
  it("suspended or invited staff get no permissions", () => {
    expect(can({ role: "super_admin", status: "suspended" }, "dashboard.view")).toBe(false);
    expect(can({ role: "super_admin", status: "invited" }, "dashboard.view")).toBe(false);
  });
  it("signed-in users without a staff role get nothing", () => {
    expect(can(null, "dashboard.view")).toBe(false);
    expect(can({ role: null, status: "active" }, "dashboard.view")).toBe(false);
  });
  it("manufacturing costs are hidden from product and content roles", () => {
    expect(can({ role: "product_manager", status: "active" }, "manufacturing.costs.view")).toBe(false);
    expect(can({ role: "content_manager", status: "active" }, "manufacturing.costs.view")).toBe(false);
    expect(can({ role: "finance_manager", status: "active" }, "manufacturing.costs.view")).toBe(true);
  });
  it("supplier info is hidden from customer support and viewers", () => {
    expect(can({ role: "customer_support", status: "active" }, "suppliers.view")).toBe(false);
    expect(ROLE_PERMISSIONS.viewer).toEqual(["dashboard.view"]);
  });
});

describe("password policy", () => {
  it("rejects short passwords and accepts strong ones", () => {
    expect(passwordProblem("short1")).not.toBeNull();
    expect(passwordProblem("onlyletterslong")).not.toBeNull();
    expect(passwordProblem("sufisilk-attar-2026")).toBeNull();
  });
});
