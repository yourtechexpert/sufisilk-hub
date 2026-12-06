import { describe, expect, it } from "vitest";
import { togglePageSelection } from "@/lib/table-selection";
import { parseCsv, validateStaffPreview, CSV_MAX_BYTES } from "@/lib/import-export";
import { validateConnection } from "@/lib/connection-config";

describe("bounded local selection", () => {
  it("selects only the visible page, preserves other pages and does not duplicate keys", () => {
    expect(togglePageSelection(["2", "25"], ["2", "3"], true)).toEqual(["2", "25", "3"]);
    expect(togglePageSelection(["2", "25", "3"], ["2", "3"], false)).toEqual(["25"]);
  });
  it("validates selected original row numbers without losing file duplicate detection", () => {
    const preview = parseCsv("full_name,email\nOne,staff@example.com\nTwo,STAFF@example.com\n,invalid");
    expect(validateStaffPreview(preview, { full_name: "full_name", email: "email" }, [1])).toEqual([
      { row: 3, field: "email", message: "Duplicate email in this file." },
    ]);
  });
});
describe("CSV dry-run limits", () => {
  it("accepts 1,000 rows and rejects 1,001 rows", () => {
    const text = "full_name,email\n" + Array.from({ length: 1000 }, (_, i) => `Staff ${i},staff${i}@example.com`).join("\n");
    expect(parseCsv(text).rows).toHaveLength(1000);
    expect(() => parseCsv(text + "\nExtra,extra@example.com")).toThrow();
  });
  it("rejects more than 5 MB including multibyte text", () => {
    expect(CSV_MAX_BYTES).toBe(5 * 1024 * 1024);
    expect(() => parseCsv("name\n" + "₹".repeat(1750000))).toThrow();
  });
});
describe("missing connection details", () => {
  it("handles a missing URL safely even when a key is supplied", () => {
    expect(validateConnection(undefined, "sb_publishable_example_not_a_real_key").state).toBe("invalid");
  });
  it("configured never means verified connectivity or authentication", () => {
    const result = validateConnection("https://pbgenliimnwzltvdzirt.supabase.co", "sb_publishable_example_not_a_real_key");
    expect(result.state).toBe("configured");
    expect(result.message).toBe("Configured; connection verification required");
  });
});