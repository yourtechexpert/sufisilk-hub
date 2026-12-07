import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { FileText } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { useDebounced } from "@/hooks/use-debounced";
import { getDocumentSettings, saveDocumentAction, listDocuments } from "@/lib/documents.functions";
import { documentAction, type InvoiceSnapshot } from "@/lib/documents";
import { listOrders } from "@/lib/sales.functions";
import { formatInr, inrToMinorUnits, minorToInrText } from "@/lib/money";
import { downloadDocument } from "@/lib/document-download";
import type { DocumentPaper } from "@/lib/document-files";
import { amountInWords } from "@/lib/document-words";
import { PageHeader, EmptyState } from "./States";
import { DataTable } from "./DataTable";
import { UnsavedChangesDialog } from "./UnsavedChangesDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
type DocRow = {
  id: string;
  name: string;
  date: string;
  total: number;
  credited: number;
  revision: number;
  reason: string;
  snapshot: InvoiceSnapshot;
  original_invoice: string;
  order_status: string;
  courier: string;
  awb: string;
};
export function DocumentsPage({
  q,
  page,
  kind,
  onSearch,
}: {
  q: string;
  page: number;
  kind: "invoices" | "credits";
  onSearch: (q: string, page: number, kind: string) => void;
}) {
  const { staff, configured } = useAuth();
  const qc = useQueryClient();
  const get = useServerFn(listDocuments);
  const getSettings = useServerFn(getDocumentSettings);
  const action = useServerFn(saveDocumentAction);
  const getOrders = useServerFn(listOrders);
  const term = useDebounced(q.slice(0, 100));
  const [orderFilter, setOrderFilter] = useState("");
  const orderTerm = useDebounced(orderFilter.slice(0, 100));
  const [mode, setMode] = useState<"settings" | "invoice" | "credit" | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<DocRow | null>(null);
  const [key, setKey] = useState("");
  const [error, setError] = useState("");
  const [pdf, setPdf] = useState<{ blob: Blob; name: string } | null>(null);
  const [generating, setGenerating] = useState(false);
  const [paper,setPaper] = useState<DocumentPaper>("a4");
  const [printDoc, setPrintDoc] = useState<DocRow | null>(null);
  const view = can(staff, "orders.view") || can(staff, "finance.view");
  const finance = can(staff, "finance.manage");
  const settings = useQuery({
    queryKey: ["document-settings", staff?.user_id],
    enabled: configured && view,
    queryFn: () => getSettings(),
  });
  const list = useQuery({
    queryKey: ["documents", staff?.user_id, kind, term, page],
    enabled: configured && view,
    queryFn: () => get({ data: { kind, q: term, page } }),
  });
  const orders = useQuery({
    queryKey: ["orders", staff?.user_id, orderTerm, 0],
    enabled: configured && mode === "invoice",
    queryFn: () => getOrders({ data: { q: orderTerm, page: 0 } }),
  });
  const mutation = useMutation({
    mutationFn: action,
    onSuccess: () => {
      setMode(null);
      setError("");
      toast.success("Document saved");
      for (const key of ["documents", "document-settings", "audit_logs", "business-summary"])
        void qc.invalidateQueries({ queryKey: [key] });
    },
    onError: (e) => setError(e.message),
  });
  function open(next: NonNullable<typeof mode>, row?: DocRow) {
    setMode(next);
    setSelected(row ?? null);
    setValues(
      next === "settings"
        ? Object.fromEntries(
            Object.entries(settings.data ?? {})
              .filter(([_, v]) => typeof v === "string")
              .map(([k, v]) => [k, String(v)]),
          )
        : {},
    );
    setKey(crypto.randomUUID());
    setError("");
    setOrderFilter("");
  }
  function field(key: string, label: string, multiline = false) {
    return (
      <div key={key}>
        <Label htmlFor={`document-${key}`}>{label}</Label>
        {multiline ? (
          <Textarea
            id={`document-${key}`}
            value={values[key] ?? ""}
            onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
          />
        ) : (
          <Input
            id={`document-${key}`}
            value={values[key] ?? ""}
            onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
          />
        )}
      </div>
    );
  }
  function submit() {
    try {
      const input =
        mode === "settings"
          ? { ...values, action: mode, revision: settings.data?.revision }
          : mode === "invoice"
            ? { ...values, action: mode, operation_key: key,ordinary_domestic:values["ordinary_domestic"]==="true" }
            : {
                ...values,
                action: mode,
                operation_key: key,
                invoice_id: selected?.id,
                revision: selected?.revision,
                amount_minor: inrToMinorUnits(values["amount_minor"] ?? ""),
              };
      mutation.mutate({ data: documentAction.parse(input) });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Check document details");
    }
  }
  function sections(row: DocRow) {
    const s = row.snapshot;
    const amount = (minor: number) => `INR ${minorToInrText(minor)}`;
    return [
      {
        title: row.original_invoice
          ? `Accounting credit note against ${row.original_invoice}`
          : "GST tax invoice",
        lines: [
          `Number: ${row.name}    Date: ${row.date}`,
          `Order: ${s.order_number}    Channel: ${s.channel}`,
        ],
      },
      {
        title: "Supplier",
        lines: [
          s.seller.legal_name,
          ...(s.seller.trade_name ? [`Trade name: ${s.seller.trade_name}`] : []),
          s.seller.address,
          `GSTIN: ${s.seller.gstin}    State: ${s.seller.state_code}`,
        ],
      },
      {
        title: "Recipient / delivery",
        lines: [
          s.recipient.name,
          s.recipient.address,
          `GSTIN: ${s.recipient.gstin || "Unregistered"}    State: ${s.recipient.state_name} (${s.recipient.state_code})`,
          s.recipient.delivery_address,
        ],
      },
      {
        title: "Goods",
        lines: s.lines.flatMap((l) => [
          `${l.name}    SKU: ${l.sku}    HSN: ${l.hsn}`,
          `${l.quantity} ${l.uqc} x ${amount(l.unit_price_minor)}    Taxable: ${amount(l.subtotal_minor)}`,
          `GST ${(l.tax_bps / 100).toFixed(2)}%    CGST ${amount(l.cgst_minor)}    SGST ${amount(l.sgst_minor)}    IGST ${amount(l.igst_minor)}`,
          ...(l.utgst_minor ? [`UTGST ${amount(l.utgst_minor)}`] : []),
        ]),
      },
      {
        title: row.original_invoice ? "Credit record" : "Totals",
        lines: [
          `Document amount: ${amount(row.total)}`,
          `Amount in words: ${amountInWords(row.total)}`,
          row.reason,
          `Reverse charge: ${s.reverse_charge ? "Yes" : "No"}`,
          ...(s.seller.trade_name ? [`For ${s.seller.trade_name}`] : []),
          s.seller.trade_name ? s.seller.signature_name : `Authorized signatory: ${s.seller.signature_name}`,
          ...(s.seller.signatory_designation ? [`${s.seller.signatory_designation} / Authorized Signatory`] : []),
          "Digital signature / statutory e-invoice validation not supplied.",
        ],
      },
    ];
  }
  async function generate(row: DocRow, variant: "invoice" | "packing" | "shipping" = "invoice") {
    setGenerating(true);
    setError("");
    setPdf(null);
    try {
      const { makeDocumentPdf } = await import("@/lib/document-files");
      const s = row.snapshot;
      const documentSections =
        variant === "invoice"
          ? sections(row)
          : [
              {
                title: variant === "packing" ? "Packing slip" : "Courier shipping label",
                lines: [
                  s.order_number,
                  `Courier: ${row.courier || "Not dispatched"}    AWB: ${row.awb || "Not assigned"}`,
                  `Payment: ${s.payment_method}${s.payment_method === "cod" ? `    COD order total INR ${minorToInrText(s.total_minor)}` : ""}`,
                ],
              },
              {
                title: "Deliver to",
                lines: [
                  s.recipient.name,
                  s.recipient.delivery_address,
                  `${s.recipient.state_name} (${s.recipient.state_code})`,
                ],
              },
              {
                title: "Items",
                lines: s.lines.map((l) => `${l.sku} · ${l.name} · ${l.quantity} ${l.uqc}`),
              },
              { title: "Sender", lines: [s.seller.trade_name ?? s.seller.legal_name, s.seller.address] },
            ];
      if (variant === "shipping" && !row.awb)
        throw new Error("Assign a real AWB through dispatch before preparing a shipping label");
      setPdf({
        blob: await makeDocumentPdf(
          row.name,
          documentSections,
          variant === "shipping" ? "thermal" : paper,
          variant === "shipping" ? row.awb : variant === "packing" ? s.order_number : row.name,
        ),
        name: `${row.name.replaceAll("/", "-")}.pdf`,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "PDF could not be generated");
    } finally {
      setGenerating(false);
    }
  }
  return (
    <>
      <PageHeader
        title="Invoices and document settings"
        description="Issue numbered, immutable GST invoice snapshots only after configuring actual seller and recipient details and product HSN/GST. Accounting credits do not trigger refunds. Statutory e-invoicing, tax-credit allocation and signed-document acceptance remain separate requirements."
        actions={
          <div className="flex gap-2">
            <Button
              variant="outline"
              disabled={!can(staff, "settings.manage") || !!mode || settings.isPending}
              onClick={() => open("settings")}
            >
              Configure legal invoice details
            </Button>
            <Button disabled={!finance || !!mode} onClick={() => open("invoice")}>
              Issue order invoice
            </Button>
          </div>
        }
      />
      <UnsavedChangesDialog
        dirty={!!mode}
        description="Unsaved invoice settings or issuance details will be lost."
      />
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button
          variant={kind === "invoices" ? "default" : "outline"}
          onClick={() => onSearch("", 0, "invoices")}
          disabled={!!mode}
        >
          Issued invoices
        </Button>
        <Button
          variant={kind === "credits" ? "default" : "outline"}
          onClick={() => onSearch("", 0, "credits")}
          disabled={!!mode}
        >
          Accounting credit notes
        </Button>
      </div>
      {settings.data?.gstin === "" && (
        <p role="status">
          Legal seller details are not configured. Invoice issuance is disabled by validation until
          real details are saved.
        </p>
      )}
      {mode && (
        <form
          className="space-y-4 rounded-lg border bg-card p-4"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <h2 className="font-semibold">
            {mode === "settings"
              ? "Actual seller / invoice settings"
              : mode === "invoice"
                ? "Issue confirmed order invoice"
                : `Accounting credit against ${selected?.name}`}
          </h2>
          <fieldset disabled={mutation.isPending} className="space-y-4">
            {mode === "settings" ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {field("legal_name", "Legal seller name")}
                {field("address", "Registered seller address", true)}
                {field("gstin", "Seller GSTIN")}
                {field("state_code", "Seller state code (two digits)")}
                {field("invoice_prefix", "Invoice prefix (1–3 letters/numbers)")}
                {field("credit_prefix", "Credit prefix (1–3 letters/numbers)")}
                {field("signature_name", "Authorized signatory name")}
              </div>
            ) : mode === "invoice" ? (
              <>
                <Label htmlFor="invoice-order-filter">Find order by notes (25 matches)</Label>
                <Input
                  id="invoice-order-filter"
                  value={orderFilter}
                  onChange={(e) => setOrderFilter(e.target.value)}
                />
                <Label htmlFor="invoice-order">Confirmed order</Label>
                <select
                  id="invoice-order"
                  className="h-9 w-full rounded-md border bg-background px-3"
                  value={values["order_id"] ?? ""}
                  onChange={(e) => setValues((v) => ({ ...v, order_id: e.target.value }))}
                >
                  <option value="">Choose order</option>
                  {values["order_id"] &&
                    !orders.data?.rows.some((r) => r.id === values["order_id"]) && (
                      <option value={values["order_id"]}>Current order selection</option>
                    )}
                  {orders.data?.rows
                    .filter((r) => !["draft", "cancelled", "rto"].includes(r.status))
                    .map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} · {r.status}
                      </option>
                    ))}
                </select>
                {field("recipient_state_code", "Recipient / place-of-supply state code")}
                {field("recipient_state_name", "Recipient state name")}
                {field("delivery_address", "Actual delivery address", true)}
                <label className="flex items-start gap-2"><input type="checkbox" checked={values["ordinary_domestic"]==="true"} onChange={e=>setValues(v=>({...v,ordinary_domestic:String(e.target.checked)}))}/><span>I confirm this is an ordinary domestic supply and the applicable place of supply has been reviewed. Statutory exceptions, inclusive-price invoices and cess require separate handling.</span></label>
              </>
            ) : (
              <>
                {field("amount_minor", "Accounting credit amount (INR)")}
                {field("reason", "Credit reason / evidence", true)}
                <p className="text-sm">
                  This records an accounting credit only. GST adjustment allocation and any bank
                  refund must be reconciled separately.
                </p>
              </>
            )}
            <Button>{mutation.isPending ? "Saving…" : "Save document action"}</Button>
            <Button
              variant="outline"
              type="button"
              onClick={() => {
                if (window.confirm("Discard document details?")) setMode(null);
              }}
            >
              Cancel document action
            </Button>
          </fieldset>
        </form>
      )}
      {pdf && (
        <div className="flex gap-2">
          <Button onClick={() => downloadDocument(pdf.blob, pdf.name)}>
            Download prepared PDF
          </Button>
          <Button variant="outline" onClick={() => setPdf(null)}>
            Clear PDF
          </Button>
        </div>
      )}
      <div className="max-w-sm space-y-1"><Label htmlFor="document-paper">PDF paper size (shipping labels use 4 × 6 inches)</Label><select id="document-paper" className="h-9 w-full rounded-md border bg-background px-3" value={paper} onChange={e=>{setPaper(e.target.value as DocumentPaper);setPdf(null);}}><option value="a4">A4</option><option value="a5">A5</option><option value="receipt80">80 mm receipt</option><option value="receipt58">58 mm receipt</option><option value="thermal">4 × 6 inches</option></select></div>
      {printDoc && (
        <section className="space-y-4 rounded-lg border bg-card p-4">
          <h2 className="font-semibold">Print preview · {printDoc.name}</h2>
          <div id="business-document-print">
            {sections(printDoc).map((section, i) => (
              <div key={i} className="mb-4 break-inside-avoid">
                <h3 className="font-semibold">{section.title}</h3>
                {section.lines.map((text, j) => (
                  <p key={j} className="whitespace-pre-wrap break-words">
                    {text}
                  </p>
                ))}
              </div>
            ))}
          </div>
          <Button onClick={() => window.print()}>Print document / save as PDF</Button>
          <Button variant="outline" onClick={() => setPrintDoc(null)}>
            Close print preview
          </Button>
        </section>
      )}
      <Input
        aria-label="Search issued documents"
        value={q}
        onChange={(e) => onSearch(e.target.value, 0, kind)}
      />
      {!configured || !view ? (
        <EmptyState icon={FileText} title="Authorized staff access required" />
      ) : list.isPending ? (
        <Skeleton className="h-40" />
      ) : list.isError ? (
        <p role="alert">
          Documents unavailable. <Button onClick={() => void list.refetch()}>Try again</Button>
        </p>
      ) : (
        <DataTable
          rows={list.data.rows}
          total={list.data.total}
          rowKey={(r) => r.id}
          page={page}
          pageSize={25}
          onPageChange={(p) => onSearch(q, p, kind)}
          columns={[
            { key: "number", label: "Number", render: (r) => r.name },
            { key: "date", label: "Date", render: (r) => r.date },
            { key: "recipient", label: "Recipient", render: (r) => r.snapshot.recipient.name },
            {
              key: "amount",
              label: "Amount / credit",
              render: (r) => `${formatInr(r.total)} · ${formatInr(r.credited)} credited`,
            },
            {
              key: "actions",
              label: "Actions",
              render: (r) => (
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={generating}
                    onClick={() => void generate(r)}
                  >
                    Prepare PDF {r.name}
                  </Button>
                  {kind === "invoices" && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={generating}
                        onClick={() => void generate(r, "packing")}
                      >
                        Prepare packing slip {r.name}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={generating || !r.awb}
                        onClick={() => void generate(r, "shipping")}
                      >
                        Prepare shipping label {r.name}
                      </Button>
                    </>
                  )}
                  <Button size="sm" variant="outline" onClick={() => setPrintDoc(r)}>
                    Print preview {r.name}
                  </Button>
                  {kind === "invoices" && (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={!finance || !!mode}
                      onClick={() => open("credit", r)}
                    >
                      Record accounting credit {r.name}
                    </Button>
                  )}
                </div>
              ),
            },
          ]}
        />
      )}
    </>
  );
}
