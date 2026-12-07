import { fireEvent, render, screen, waitFor, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BarcodePrinting } from "@/components/hub/BarcodePrinting";

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("independent label preparation flow", () => {
  it("generates real Code 128 SVG for a supplied identifier and invokes browser printing", async () => {
    const print = vi.spyOn(window, "print").mockImplementation(() => {});
    render(<BarcodePrinting />);
    fireEvent.change(screen.getByLabelText("Internal barcode"), { target: { value: "SS-PER-001-050" } });
    fireEvent.change(screen.getByLabelText("Copies"), { target: { value: "2" } });
    fireEvent.submit(screen.getByRole("form"));
    await waitFor(() => expect(screen.getAllByRole("img")).toHaveLength(2));
    const image = screen.getAllByRole("img")[0];
    const svg = decodeURIComponent(image?.getAttribute("src")?.split(",")[1] ?? "");
    expect(svg).toContain("<svg");
    expect(svg).toContain("<path");
    fireEvent.click(screen.getByRole("button", { name: "Print / PDF" }));
    expect(print).toHaveBeenCalledTimes(1);
    fireEvent.change(screen.getByLabelText("Internal barcode"), { target: { value: "OTHER-APPROVED-ID" } });
    expect(screen.queryAllByRole("img")).toHaveLength(0);
    expect(screen.getByRole("button", { name: "Print / PDF" })).toBeDisabled();
  });

  it("refuses a physically undersized label rather than shrinking bars below its minimum", async () => {
    render(<BarcodePrinting />);
    fireEvent.change(screen.getByLabelText("Internal barcode"), { target: { value: "SS-PER-001-050" } });
    fireEvent.change(screen.getByLabelText("Width (mm)"), { target: { value: "25" } });
    fireEvent.submit(screen.getByRole("form"));
    await waitFor(() => expect(screen.getByRole("alert")).toBeInTheDocument());
    expect(screen.queryAllByRole("img")).toHaveLength(0);
    expect(screen.getByRole("button", { name: "Print / PDF" })).toBeDisabled();
  });
});