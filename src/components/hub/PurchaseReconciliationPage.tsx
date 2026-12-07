import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { FileText } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { useDebounced } from "@/hooks/use-debounced";
import { listOperations } from "@/lib/operations.functions";
import { listReconciliation, reconcilePurchase } from "@/lib/purchase-reconciliation.functions";
import { reconcileAction, invoiceBalance, type reconcileRow } from "@/lib/purchase-reconciliation";
import type { z } from "zod";
import { inrToMinorUnits, formatInr } from "@/lib/money";
import { DataTable } from "./DataTable";
import { PageHeader, EmptyState } from "./States";
import { UnsavedChangesDialog } from "./UnsavedChangesDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
type Row = z.infer<typeof reconcileRow>;
export function PurchaseReconciliationPage({
  kind,
  q,
  page,
  onSearch,
}: {
  kind: "invoices" | "payments" | "returns";
  q: string;
  page: number;
  onSearch: (q: string, page: number, kind: string) => void;
}) {
  const { staff, configured } = useAuth();
  const qc = useQueryClient();
  const get = useServerFn(listReconciliation);
  const save = useServerFn(reconcilePurchase);
  const purchasesFn = useServerFn(listOperations);
  const term = useDebounced(q.slice(0, 100));
  const [filter, setFilter] = useState("");
  const filterTerm = useDebounced(filter.slice(0, 100));
  const [mode, setMode] = useState<"invoice" | "return" | "payment" | "refund" | "credit" | null>(
    null,
  );
  const [selected, setSelected] = useState<Row | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [key, setKey] = useState("");
  const [error, setError] = useState("");
  const view = can(staff, kind === "returns" ? "suppliers.view" : "finance.view");
  const finance = can(staff, "finance.manage");
  const manage = can(staff, "suppliers.manage");
  const list = useQuery({
    queryKey: ["purchase-reconciliation", staff?.user_id, kind, term, page],
    enabled: configured && view,
    queryFn: () => get({ data: { kind, q: term, page } }),
  });
  const purchases = useQuery({
    queryKey: ["operations", staff?.user_id, "purchases", filterTerm, 0],
    enabled: configured && (mode === "invoice" || mode === "return"),
    queryFn: () => purchasesFn({ data: { kind: "purchases", q: filterTerm, page: 0 } }),
  });
  const mutation = useMutation({
    mutationFn: save,
    onSuccess: () => {
      setMode(null);
      setError("");
      toast.success("Reconciliation recorded");
      for (const key of [
        "purchase-reconciliation",
        "operations",
        "audit_logs",
        "business-summary",
        "reports",
      ])
        void qc.invalidateQueries({ queryKey: [key] });
    },
    onError: (e) => setError(e.message),
  });
  function open(action: NonNullable<typeof mode>, row?: Row) {
    setMode(action);
    setSelected(row ?? null);
    setValues({ subtotal_minor: "", tax_minor: "0", delivery_minor: "0", discount_minor: "0" });
    setFilter("");
    setKey(crypto.randomUUID());
    setError("");
  }
  function submit() {
    try {
      let p: Record<string, unknown> = { action: mode, operation_key: key, ...values };
      if (mode === "invoice")
        p = {
          ...p,
          subtotal_minor: inrToMinorUnits(values["subtotal_minor"] ?? ""),
          tax_minor: inrToMinorUnits(values["tax_minor"] ?? ""),
          delivery_minor: inrToMinorUnits(values["delivery_minor"] ?? ""),
          discount_minor: inrToMinorUnits(values["discount_minor"] ?? ""),
        };
      else if (mode !== "return")
        p = {
          ...p,
          invoice_id: selected?.id,
          revision: selected?.revision,
          amount_minor: inrToMinorUnits(values["amount_minor"] ?? ""),
        };
      const parsed = reconcileAction.parse(p);
      mutation.mutate({ data: parsed });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Check reconciliation details");
    }
  }
  function field(key: string, label: string, type = "text") {
    return (
      <div key={key}>
        <Label htmlFor={`reconcile-${key}`}>{label}</Label>
        <Input
          id={`reconcile-${key}`}
          type={type}
          value={values[key] ?? ""}
          onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
        />
      </div>
    );
  }
  const ordered = purchases.data?.rows.find((r) => r.id === values["purchase_order_id"]);
  return (
    <>
      <PageHeader
        title="Purchasing reconciliation"
        description="Record supplier invoices, credits and actual payments/refunds; no money is sent. Purchase returns remove available stock at its current warehouse valuation, separately from supplier credits. Received quantities remain historical."
        actions={
          <div className="flex gap-2">
            <Button disabled={!finance || !!mode} onClick={() => open("invoice")}>
              Record supplier invoice
            </Button>
            <Button variant="outline" disabled={!manage || !!mode} onClick={() => open("return")}>
              Return received material
            </Button>
          </div>
        }
      />
      <div className="flex gap-2">
        {(["invoices", "payments", "returns"] as const).map((tab) => (
          <Button
            key={tab}
            variant={kind === tab ? "default" : "outline"}
            disabled={!!mode}
            onClick={() => onSearch("", 0, tab)}
          >
            {tab === "invoices"
              ? "Supplier invoices"
              : tab === "payments"
                ? "Payments and credits"
                : "Purchase returns"}
          </Button>
        ))}
      </div>
      <UnsavedChangesDialog
        dirty={!!mode}
        description="Unsaved supplier reconciliation details will be lost."
      />
      {error && (
        <p role="alert" className="text-destructive">
          {error}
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
            Record {mode}
            {selected ? ` · ${selected.name}` : ""}
          </h2>
          <fieldset disabled={mutation.isPending} className="space-y-4">
            {mode === "invoice" || mode === "return" ? (
              <>
                <Label htmlFor="purchase-filter">
                  Find received purchase by notes (25 matches)
                </Label>
                <Input
                  id="purchase-filter"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                />
                <Label htmlFor="reconcile-po">Received purchase order</Label>
                <select
                  id="reconcile-po"
                  className="h-9 w-full rounded-md border bg-background px-3"
                  value={values["purchase_order_id"] ?? ""}
                  onChange={(e) =>
                    setValues((v) => ({ ...v, purchase_order_id: e.target.value, material_id: "" }))
                  }
                >
                  <option value="">Choose received purchase</option>
                  {values["purchase_order_id"] &&
                    !purchases.data?.rows.some((r) => r.id === values["purchase_order_id"]) && (
                      <option value={values["purchase_order_id"]}>
                        Current purchase selection
                      </option>
                    )}
                  {purchases.data?.rows
                    .filter((r) => ["partial", "received"].includes(r.status))
                    .map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} · {r.warehouse}
                      </option>
                    ))}
                </select>
                {purchases.isError && <p role="alert">Purchases unavailable</p>}
                {mode === "return" ? (
                  <>
                    <Label htmlFor="reconcile-material">Received material</Label>
                    <select
                      id="reconcile-material"
                      className="h-9 w-full rounded-md border bg-background px-3"
                      value={values["material_id"] ?? ""}
                      onChange={(e) => setValues((v) => ({ ...v, material_id: e.target.value }))}
                    >
                      <option value="">Choose received material</option>
                      {ordered?.lines
                        .filter((l) => Number(l.received) > 0)
                        .map((l) => (
                          <option key={l.material_id} value={l.material_id}>
                            {l.material_id} · received {l.received}
                          </option>
                        ))}
                    </select>
                    {field("quantity", "Return quantity (material stock unit)")}
                    {field("reason", "Reason for return")}
                  </>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {field("invoice_number", "Supplier invoice number")}
                    {field("invoice_date", "Invoice date", "date")}
                    {field("due_date", "Payment due date", "date")}
                    {field("subtotal_minor", "Subtotal (INR)")}
                    {field("tax_minor", "Tax recorded on invoice (INR)")}
                    {field("delivery_minor", "Delivery expense (INR)")}
                    {field("discount_minor", "Discount (INR)")}
                  </div>
                )}
              </>
            ) : (
              <>
                {field("amount_minor", "Amount (INR)")}
                {field(
                  "reference",
                  mode === "credit"
                    ? "Supplier credit-note reference"
                    : "Actual bank/payment reference",
                )}
                <p className="text-sm">
                  Record only confirmed supplier documents or actual external transactions. This
                  does not charge or refund any account.
                </p>
              </>
            )}
            <div className="flex gap-2">
              <Button>{mutation.isPending ? "Saving…" : "Save reconciliation"}</Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  if (window.confirm("Discard these details?")) setMode(null);
                }}
              >
                Cancel reconciliation
              </Button>
            </div>
          </fieldset>
        </form>
      )}
      <Input
        aria-label="Search purchasing reconciliation"
        value={q}
        onChange={(e) => onSearch(e.target.value, 0, kind)}
        placeholder={
          kind === "invoices"
            ? "Search supplier invoice number"
            : kind === "payments"
              ? "Search transaction reference"
              : "Search return reason"
        }
      />
      {!configured || !view ? (
        <EmptyState icon={FileText} title="Authorized staff access required" />
      ) : list.isPending ? (
        <Skeleton className="h-40" />
      ) : list.isError ? (
        <p role="alert">
          Reconciliation could not be loaded.{" "}
          <Button onClick={() => void list.refetch()}>Try again</Button>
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
            {
              key: "name",
              label: kind === "returns" ? "Material" : "Invoice",
              render: (r) => r.name,
            },
            { key: "supplier", label: "Supplier", render: (r) => r.supplier },
            { key: "date", label: "Date", render: (r) => r.date.slice(0, 10) },
            {
              key: "amount",
              label: kind === "returns" ? "Returned quantity" : "Amount",
              render: (r) => (kind === "returns" ? r.quantity : formatInr(r.total)),
            },
            {
              key: "reference",
              label: kind === "invoices" ? "Due date" : "Reference / reason",
              render: (r) => `${r.material} ${r.reference}`,
            },
            ...(kind === "invoices"
              ? [
                  {
                    key: "balance",
                    label: "Reconciliation",
                    render: (r: Row) => {
                      const b = invoiceBalance({
                        total_minor: r.total,
                        paid_minor: r.paid,
                        credit_minor: r.credit,
                      });
                      return `Paid ${formatInr(r.paid)} · Credit ${formatInr(r.credit)} · Due ${formatInr(b.outstanding)} · Refund owed ${formatInr(b.refund_due)}`;
                    },
                  },
                  {
                    key: "actions",
                    label: "Actions",
                    render: (r: Row) => (
                      <div className="flex flex-wrap gap-2">
                        {(["payment", "refund", "credit"] as const).map((action) => (
                          <Button
                            key={action}
                            size="sm"
                            variant="outline"
                            disabled={!finance || !!mode}
                            onClick={() => open(action, r)}
                          >
                            Record {action} {r.name}
                          </Button>
                        ))}
                      </div>
                    ),
                  },
                ]
              : []),
          ]}
        />
      )}
    </>
  );
}
