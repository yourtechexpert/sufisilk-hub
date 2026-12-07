import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
const mocks = vi.hoisted(() => ({
  list: vi.fn(),
  settings: vi.fn(),
  action: vi.fn(),
  orders: vi.fn(),
  pdf: vi.fn(),
  download: vi.fn(),
}));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/auth", () => ({
  useAuth: () => ({
    configured: true,
    staff: {
      user_id: "00000000-0000-4000-8000-000000000001",
      role: "super_admin",
      status: "active",
    },
  }),
}));
vi.mock("@/lib/documents.functions", () => ({
  listDocuments: mocks.list,
  getDocumentSettings: mocks.settings,
  saveDocumentAction: mocks.action,
}));
vi.mock("@/lib/sales.functions", () => ({ listOrders: mocks.orders }));
vi.mock("@/lib/document-files", () => ({ makeDocumentPdf: mocks.pdf }));
vi.mock("@/lib/document-download", () => ({ downloadDocument: mocks.download }));
vi.mock("@/components/hub/UnsavedChangesDialog", () => ({ UnsavedChangesDialog: () => null }));
import { DocumentsPage } from "@/components/hub/DocumentsPage";
const id = "00000000-0000-4000-8000-000000000001";
const snapshot = {
  seller: {
    legal_name: "Test legal seller",
    address: "Full original seller address",
    gstin: "27AAAAA0000A1Z5",
    state_code: "27",
    signature_name: "Test signatory",
  },
  recipient: {
    name: "Test recipient",
    address: "Full original recipient",
    gstin: "",
    state_code: "27",
    state_name: "Test state",
    delivery_address: "Full original delivery",
  },
  lines: [
    {
      variation_id: id,
      sku: "TEST-50",
      name: "Full original product",
      hsn: "330300",
      uqc: "NOS",
      quantity: 1,
      unit_price_minor: 10000,
      tax_bps: 1800,
      subtotal_minor: 10000,
      tax_minor: 1800,
      cgst_minor: 900,
      sgst_minor: 900,
      igst_minor: 0,
    },
  ],
  order_number: "ORD-1",
  channel: "manual",
  payment_method: "prepaid",
  reverse_charge: false,
  total_minor: 11800,
};
beforeEach(() => {
  cleanup();
  mocks.list.mockResolvedValue({
    total: 1,
    rows: [
      {
        id,
        name: "INV/2627/000001",
        date: "2026-12-07",
        total: 11800,
        credited: 0,
        revision: 1,
        reason: "",
        snapshot,
        original_invoice: "",
        order_status: "delivered",
        courier: "Actual test courier",
        awb: "TEST-AWB",
      },
    ],
  });
  mocks.settings.mockResolvedValue({ revision: 1, gstin: "27AAAAA0000A1Z5" });
  mocks.orders.mockResolvedValue({ rows: [], total: 0 });
  mocks.action.mockReset().mockResolvedValue({ id });
  mocks.pdf.mockReset().mockResolvedValue(new Blob(["PDF"], { type: "application/pdf" }));
  mocks.download.mockReset();
});
function mount() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={qc}>
      <DocumentsPage q="" page={0} kind="invoices" onSearch={() => {}} />
    </QueryClientProvider>,
  );
}
describe("issued document interactions", () => {
  it("prepares an invoice barcode and only downloads on the subsequent click", async () => {
    mount();
    fireEvent.click(await screen.findByRole("button", { name: "Prepare PDF INV/2627/000001" }));
    const download = await screen.findByRole("button", { name: "Download prepared PDF" });
    expect(mocks.pdf.mock.calls[0]?.[3]).toBe("INV/2627/000001");
    expect(mocks.download).not.toHaveBeenCalled();
    fireEvent.click(download);
    expect(mocks.download).toHaveBeenCalledWith(expect.any(Blob), "INV-2627-000001.pdf");
  });
  it("prepares a packing slip without private prices or taxes", async () => {
    mount();
    fireEvent.click(
      await screen.findByRole("button", { name: "Prepare packing slip INV/2627/000001" }),
    );
    await waitFor(() => expect(mocks.pdf).toHaveBeenCalled());
    const sections = mocks.pdf.mock.calls[0]?.[1];
    expect(JSON.stringify(sections)).toContain("Full original delivery");
    expect(JSON.stringify(sections)).not.toContain("CGST");
    expect(mocks.pdf.mock.calls[0]?.[3]).toBe("ORD-1");
  });
  it("converts accounting credit amounts to integer paise", async () => {
    mount();
    fireEvent.click(
      await screen.findByRole("button", { name: "Record accounting credit INV/2627/000001" }),
    );
    fireEvent.change(screen.getByLabelText("Accounting credit amount (INR)"), {
      target: { value: "1.25" },
    });
    fireEvent.change(screen.getByLabelText("Credit reason / evidence"), {
      target: { value: "Actual document correction" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save document action" }));
    await waitFor(() =>
      expect(mocks.action.mock.calls[0]?.[0]).toEqual({
        data: expect.objectContaining({ action: "credit", amount_minor: 125, invoice_id: id }),
      }),
    );
  });
});
