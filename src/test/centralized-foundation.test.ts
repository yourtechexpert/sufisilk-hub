import { describe, expect, it } from "vitest";
import { can, ROLE_PERMISSIONS, ROLES } from "@/lib/permissions";
import { parseStaffProfile } from "@/lib/staff-profile";
import { productDraftSchema, supplierSchema, cmsDraftSchema, recordSearch } from "@/lib/core-records";
import { invitationAllowed } from "@/lib/staff-invitations";

describe("centralized staff authorization", () => {
  it("requires role administration to invite privileged staff and never invites an owner", () => {
    expect(invitationAllowed(false, true, "viewer")).toBe(false);
    expect(invitationAllowed(true, false, "viewer")).toBe(true);
    expect(invitationAllowed(true, false, "administrator")).toBe(false);
    expect(invitationAllowed(true, true, "administrator")).toBe(true);
    expect(invitationAllowed(true, true, "super_admin")).toBe(false);
  });
  it("database permission revocation overrides a default Super Admin role", () => {
    expect(can({ role: "super_admin", status: "active", permissions: [] }, "catalog.create")).toBe(false);
  });
  it("custom database permissions apply without inventing a predefined role", () => {
    const staff = parseStaffProfile({ user_id: "a730b952-9ec2-4892-9c2e-3bba76bdca1f", email: "custom@example.com", full_name: null, role: "custom", status: "active", permissions: ["catalog.view"] });
    expect(can(staff, "catalog.view")).toBe(true);
    expect(can(staff, "catalog.publish")).toBe(false);
  });
  it("suspended staff have no permissions even when previously granted", () => {
    expect(can({ role: "super_admin", status: "suspended", permissions: ["catalog.create"] }, "catalog.create")).toBe(false);
  });
  it("includes the required production and procurement roles without publication grants", () => {
    expect(ROLES).toContain("production_manager"); expect(ROLES).toContain("procurement_manager");
    expect(ROLE_PERMISSIONS.product_manager).not.toContain("catalog.publish");
    expect(ROLE_PERMISSIONS.production_manager).toContain("manufacturing.manage");
  });
});
describe("private record validation", () => {
  it("preserves full product descriptions without trimming customer content", () => {
    const description = "  Complete original description.\nSecond paragraph.  ";
    expect(productDraftSchema.parse({ name: "Original", slug: "original", product_type: "perfume", description, short_description: "Original" }).description).toBe(description);
  });
  it("refuses invalid supplier email rather than silently saving it", () => {
    expect(supplierSchema.safeParse({ name: "Supplier", business_name: "", contact_person: "", email: "invalid", phone: "", category: "", notes: "" }).success).toBe(false);
  });
  it("preserves full CMS content and rejects unsafe keys", () => {
    const body = "\nFull original content\n";
    expect(cmsDraftSchema.parse({ title: "Policy", content_key: "policies/privacy", body }).body).toBe(body);
    expect(cmsDraftSchema.safeParse({ title: "Policy", content_key: "<script>", body }).success).toBe(false);
  });
  it("bounds pagination to a nonnegative page", () => {
    expect(recordSearch({ page: -1, q: "oil" })).toEqual({ page: 0, q: "oil" });
    expect(recordSearch({ page: Infinity })).toEqual({ page: 0, q: "" });
  });
});