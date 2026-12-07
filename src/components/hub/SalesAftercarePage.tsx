import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { ShoppingBag } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { useDebounced } from "@/hooks/use-debounced";
import { listOrders } from "@/lib/sales.functions";
import {
  listAftercare,
  salesAftercareAction,
  getReturnOrder,
} from "@/lib/sales-aftercare.functions";
import { aftercareAction, type AftercareRow } from "@/lib/sales-aftercare";
import { addBarcodeScan } from "@/lib/sales";
import { inrToMinorUnits, formatInr } from "@/lib/money";
import { PageHeader, EmptyState } from "./States";
import { DataTable } from "./DataTable";
import { UnsavedChangesDialog } from "./UnsavedChangesDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
export function SalesAftercarePage({
  q,
  page,
  kind,
  onSearch,
}: {
  q: string;
  page: number;
  kind: "returns" | "cod";
  onSearch: (q: string, page: number, kind: string) => void;
}) {
  const { staff, configured } = useAuth();
  const qc = useQueryClient();
  const get = useServerFn(listAftercare),
    save = useServerFn(salesAftercareAction),
    orderFn = useServerFn(listOrders),
    detailFn = useServerFn(getReturnOrder);
  const term = useDebounced(q.slice(0, 100));
  const [filter, setFilter] = useState("");
  const orderTerm = useDebounced(filter.slice(0, 100));
  const [mode, setMode] = useState<"request" | "receive" | "approve" | "reject" | "cod" | null>(
    null,
  );
  const [selected, setSelected] = useState<AftercareRow | null>(null);
  const [order, setOrder] = useState("");
  const [returnKind, setReturnKind] = useState("customer");
  const [reason, setReason] = useState("");
  const [quantities, setQuantities] = useState<Record<string, string>>({});
  const [values, setValues] = useState<Record<string, string>>({});
  const [key, setKey] = useState("");
  const [error, setError] = useState("");
  const [barcode, setBarcode] = useState("");
  const [scans, setScans] = useState<Record<string, number>>({});
  const view = can(staff, kind === "cod" ? "finance.view" : "orders.view"),
    manage = can(staff, "orders.manage"),
    finance = can(staff, "finance.manage");
  const list = useQuery({
    queryKey: ["aftercare", staff?.user_id, kind, term, page],
    enabled: configured && view,
    queryFn: () => get({ data: { kind, q: term, page } }),
  });
  const orders = useQuery({
    queryKey: ["orders", staff?.user_id, orderTerm, 0],
    enabled: configured && (mode === "request" || mode === "cod"),
    queryFn: () => orderFn({ data: { q: orderTerm, page: 0 } }),
  });
  const detail = useQuery({
    queryKey: ["return-order", staff?.user_id, order],
    enabled: configured && !!order && mode === "request",
    queryFn: () => detailFn({ data: { id: order } }),
  });
  const mutation = useMutation({
    mutationFn: save,
    onSuccess: () => {
      setMode(null);
      setError("");
      toast.success("Aftercare action recorded");
      for (const key of [
        "aftercare",
        "orders",
        "return-order",
        "operations",
        "core",
        "audit_logs",
        "business-summary",
        "reports",
      ])
        void qc.invalidateQueries({ queryKey: [key] });
    },
    onError: (e) => setError(e.message),
  });
  function open(next: NonNullable<typeof mode>, row?: AftercareRow) {
    setMode(next);
    setSelected(row ?? null);
    setOrder("");
    setReason("");
    setScans({});
    setBarcode("");
    setQuantities({});
    setValues({});
    setFilter("");
    setKey(crypto.randomUUID());
    setError("");
  }
  function submit() {
    try {
      let payload: unknown;
      if (mode === "request")
        payload = {
          action: mode,
          operation_key: key,
          order_id: order,
          kind: returnKind,
          reason,
          lines: (detail.data?.lines ?? [])
            .filter((l) => Number(quantities[l.variation_id] ?? 0) > 0)
            .map((l) => ({
              variation_id: l.variation_id,
              quantity: Number(quantities[l.variation_id]),
            })),
        };
      else if (mode === "cod")
        payload = {
          action: mode,
          operation_key: key,
          order_id: order,
          gross_minor: inrToMinorUnits(values["gross"] ?? ""),
          fee_minor: inrToMinorUnits(values["fee"] ?? ""),
          net_minor: inrToMinorUnits(values["net"] ?? ""),
          reference: reason,
        };
      else
        payload = {
          action: mode,
          operation_key: key,
          id: selected?.id,
          revision: selected?.revision,
          ...(mode === "receive"
            ? { scans: Object.entries(scans).map(([barcode, quantity]) => ({ barcode, quantity })) }
            : { notes: reason }),
        };
      mutation.mutate({ data: aftercareAction.parse(payload) });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Check aftercare details");
    }
  }
  function scan() {
    try {
      setScans(addBarcodeScan(scans, barcode, selected?.lines ?? []));
      setBarcode("");
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Scan rejected");
    }
  }
  return (
    <>
      <PageHeader
        title="Returns, RTO and COD reconciliation"
        description="Customer returns follow delivery; RTO follows dispatch. Scan physical returns and inspect before restocking or permitting refund records. COD entries reconcile actual collections, courier fees and bank remittance; no external transaction is sent."
        actions={
          <div className="flex gap-2">
            <Button disabled={!manage || !!mode} onClick={() => open("request")}>
              Request customer return / RTO
            </Button>
            <Button variant="outline" disabled={!finance || !!mode} onClick={() => open("cod")}>
              Record actual COD settlement
            </Button>
          </div>
        }
      />
      <UnsavedChangesDialog dirty={!!mode} description="Unsaved return/COD details will be lost." />
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button
          disabled={!!mode}
          variant={kind === "returns" ? "default" : "outline"}
          onClick={() => onSearch("", 0, "returns")}
        >
          Returns and RTO
        </Button>
        <Button
          disabled={!!mode}
          variant={kind === "cod" ? "default" : "outline"}
          onClick={() => onSearch("", 0, "cod")}
        >
          COD settlements
        </Button>
      </div>
      {mode && (
        <form
          className="space-y-4 rounded-lg border bg-card p-4"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <h2 className="font-semibold">
            {mode} {selected?.name}
          </h2>
          <fieldset disabled={mutation.isPending} className="space-y-4">
            {mode === "request" || mode === "cod" ? (
              <>
                <Label htmlFor="aftercare-order-filter">Find order by notes (25 matches)</Label>
                <Input
                  id="aftercare-order-filter"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                />
                <Label htmlFor="aftercare-order">Order</Label>
                <select
                  id="aftercare-order"
                  className="h-9 w-full rounded-md border bg-background px-3"
                  value={order}
                  onChange={(e) => {
                    setOrder(e.target.value);
                    setQuantities({});
                  }}
                >
                  <option value="">Choose order</option>
                  {order && !orders.data?.rows.some((r) => r.id === order) && (
                    <option value={order}>Current order selection</option>
                  )}
                  {orders.data?.rows
                    .filter((r) =>
                      mode === "cod"
                        ? r.status === "delivered" && r.payment_method === "cod"
                        : ["shipped", "delivered"].includes(r.status),
                    )
                    .map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} · {r.status}
                      </option>
                    ))}
                </select>
                {mode === "request" ? (
                  <>
                    <Label htmlFor="return-kind">Return kind</Label>
                    <select
                      id="return-kind"
                      className="h-9 w-full rounded-md border bg-background px-3"
                      value={returnKind}
                      onChange={(e) => setReturnKind(e.target.value)}
                    >
                      <option value="customer">Customer return (delivered order)</option>
                      <option value="rto">Return to origin (shipped order)</option>
                    </select>
                    {detail.data?.lines.map((l) => (
                      <div key={l.variation_id}>
                        <Label htmlFor={`return-quantity-${l.variation_id}`}>
                          {l.sku} · return units (original {l.quantity}; leave blank to exclude)
                        </Label>
                        <Input
                          id={`return-quantity-${l.variation_id}`}
                          value={quantities[l.variation_id] ?? ""}
                          onChange={(e) =>
                            setQuantities((v) => ({ ...v, [l.variation_id]: e.target.value }))
                          }
                        />
                      </div>
                    ))}
                  </>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-3">
                    {["gross", "fee", "net"].map((k) => (
                      <div key={k}>
                        <Label htmlFor={`cod-${k}`}>
                          {k === "gross"
                            ? "Gross customer collection"
                            : k === "fee"
                              ? "Courier fee"
                              : "Net bank remittance"}{" "}
                          (INR)
                        </Label>
                        <Input
                          id={`cod-${k}`}
                          value={values[k] ?? ""}
                          onChange={(e) => setValues((v) => ({ ...v, [k]: e.target.value }))}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : mode === "receive" ? (
              <>
                <Label htmlFor="return-barcode">Scan returned unit barcode</Label>
                <Input
                  id="return-barcode"
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      scan();
                    }
                  }}
                />
                <Button type="button" variant="outline" onClick={scan}>
                  Add returned unit scan
                </Button>
                {selected?.lines.map((l) => (
                  <p key={l.variation_id}>
                    {l.sku}: {scans[l.barcode] ?? 0} / {l.quantity} scanned
                  </p>
                ))}
              </>
            ) : (
              <p>
                Approve only inspected sellable goods. Reject leaves returned goods outside sellable
                inventory.
              </p>
            )}
            {mode !== "receive" && (
              <div>
                <Label htmlFor="aftercare-reason">
                  {mode === "cod"
                    ? "Actual bank / courier settlement reference"
                    : mode === "request"
                      ? "Reason for return"
                      : "Quality inspection evidence"}
                </Label>
                <Input
                  id="aftercare-reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
              </div>
            )}
            <Button>{mutation.isPending ? "Saving…" : "Save aftercare action"}</Button>
            <Button
              variant="outline"
              type="button"
              onClick={() => {
                if (window.confirm("Discard these details?")) setMode(null);
              }}
            >
              Cancel aftercare action
            </Button>
          </fieldset>
        </form>
      )}
      <Input
        aria-label="Search returns and COD"
        value={q}
        onChange={(e) => onSearch(e.target.value, 0, kind)}
      />
      {!configured || !view ? (
        <EmptyState icon={ShoppingBag} title="Authorized staff access required" />
      ) : list.isPending ? (
        <Skeleton className="h-40" />
      ) : list.isError ? (
        <p role="alert">
          Aftercare records unavailable.{" "}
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
            { key: "name", label: "Order", render: (r) => r.name },
            { key: "kind", label: "Kind / state", render: (r) => `${r.kind} · ${r.status}` },
            {
              key: "amount",
              label: kind === "cod" ? "Gross / fee / net" : "Potential refund ceiling",
              render: (r) =>
                kind === "cod"
                  ? `${formatInr(r.amount)} / ${formatInr(r.fee)} / ${formatInr(r.net)}`
                  : `${formatInr(r.amount)}${r.status === "approved" ? " · eligible" : " · not approved"}`,
            },
            { key: "reason", label: "Reason / evidence", render: (r) => r.reason },
            {
              key: "actions",
              label: "Actions",
              render: (r) => (
                <div className="flex gap-2">
                  {r.status === "requested" && (
                    <Button
                      size="sm"
                      disabled={!manage || !!mode}
                      onClick={() => open("receive", r)}
                    >
                      Scan received return {r.name}
                    </Button>
                  )}
                  {r.status === "received" &&
                    (["approve", "reject"] as const).map((a) => (
                      <Button
                        key={a}
                        size="sm"
                        variant="outline"
                        disabled={!manage || !!mode}
                        onClick={() => open(a, r)}
                      >
                        {a} inspected return {r.name}
                      </Button>
                    ))}
                  {r.status === "requested" && (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={!manage || !!mode || mutation.isPending}
                      onClick={() => {
                        if (window.confirm(`Cancel return request ${r.name}?`))
                          mutation.mutate({
                            data: {
                              action: "cancel",
                              operation_key: crypto.randomUUID(),
                              id: r.id,
                              revision: r.revision,
                            },
                          });
                      }}
                    >
                      Cancel return request {r.name}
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
