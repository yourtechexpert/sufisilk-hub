import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { FileText } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { useDebounced } from "@/hooks/use-debounced";
import { listQuotationRequests, quotationRequestAction } from "@/lib/supplier-links.functions";
import { requestCreate, supplierLink, type RequestRow } from "@/lib/supplier-links";
import { formatInr } from "@/lib/money";
import { PageHeader, EmptyState } from "./States";
import { ReferenceSelect } from "./ReferenceSelect";
import { DataTable } from "./DataTable";
import { UnsavedChangesDialog } from "./UnsavedChangesDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
export function QuotationRequestsPage({
  q,
  page,
  onSearch,
}: {
  q: string;
  page: number;
  onSearch: (q: string, page: number) => void;
}) {
  const { staff, configured } = useAuth();
  const qc = useQueryClient();
  const get = useServerFn(listQuotationRequests);
  const save = useServerFn(quotationRequestAction);
  const term = useDebounced(q.slice(0, 100));
  const manage = can(staff, "suppliers.manage");
  const view = can(staff, "suppliers.view");
  const [open, setOpen] = useState(false);
  const [supplier, setSupplier] = useState("");
  const [title, setTitle] = useState("");
  const [days, setDays] = useState("7");
  const [items, setItems] = useState([{ material_id: "", quantity: "" }]);
  const [link, setLink] = useState("");
  const [selected, setSelected] = useState<RequestRow | null>(null);
  const [notes, setNotes] = useState("");
  const [accept, setAccept] = useState(false);
  const [error, setError] = useState("");
  const list = useQuery({
    queryKey: ["quotation-requests", staff?.user_id, term, page],
    enabled: configured && view,
    queryFn: () => get({ data: { q: term, page } }),
  });
  const mutation = useMutation({
    mutationFn: save,
    onSuccess: (r) => {
      setOpen(false);
      setSelected(null);
      setError("");
      if (r.token) setLink(supplierLink(window.location.origin, r.token));
      toast.success("Request saved");
      for (const key of [
        "quotation-requests",
        "core",
        "quotation-comparison",
        "quotation-history",
        "audit_logs",
        "business-summary",
      ])
        void qc.invalidateQueries({ queryKey: [key] });
    },
    onError: (e) => setError(e.message),
  });
  function create() {
    const parsed = requestCreate.safeParse({
      action: "create",
      supplier_id: supplier,
      title,
      days: Number(days),
      items,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check request");
      return;
    }
    mutation.mutate({ data: parsed.data });
  }
  return (
    <>
      <PageHeader
        title="Supplier quotation requests"
        description="Expiring private links show only the chosen supplier’s read-only reference prices. Optional responses are reviewed before creating new quotations. Links are shown once, never emailed automatically."
        actions={
          <Button
            disabled={!manage || open || !!link}
            onClick={() => {
              setOpen(true);
              setTitle("");
              setSupplier("");
              setItems([{ material_id: "", quantity: "" }]);
              setError("");
            }}
          >
            New quotation request
          </Button>
        }
      />
      <UnsavedChangesDialog
        dirty={open || !!link}
        description="Unsaved details or the newly generated private link will be lost. Copy the link before leaving."
      />
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      {link && (
        <section className="space-y-3 rounded-lg border bg-card p-4">
          <Label htmlFor="private-supplier-link">Private supplier link — copy now</Label>
          <Input id="private-supplier-link" readOnly value={link} />
          <p className="text-sm text-muted-foreground">
            Send this only to the intended supplier. It cannot be recovered later; revoke the
            request if it is shared accidentally. No message has been sent.
          </p>
          <Button
            onClick={() => {
              void navigator.clipboard
                .writeText(link)
                .then(() => toast.success("Private link copied"))
                .catch(() => setError("Select and copy the link manually."));
            }}
          >
            Copy private link
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              if (window.confirm("Have you copied the private link? It cannot be recovered."))
                setLink("");
            }}
          >
            I saved the link
          </Button>
        </section>
      )}
      {open && (
        <form
          className="space-y-4 rounded-lg border bg-card p-4"
          onSubmit={(e) => {
            e.preventDefault();
            create();
          }}
        >
          <fieldset disabled={mutation.isPending} className="space-y-4">
            <Label htmlFor="request-title">Request title</Label>
            <Input id="request-title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <Label htmlFor="request-supplier">Supplier</Label>
            <ReferenceSelect
              id="request-supplier"
              kind="suppliers"
              value={supplier}
              onChange={setSupplier}
            />
            <Label htmlFor="request-days">Link valid for days (1–30)</Label>
            <Input
              id="request-days"
              type="number"
              min={1}
              max={30}
              value={days}
              onChange={(e) => setDays(e.target.value)}
            />
            {items.map((item, i) => (
              <div key={i} className="grid gap-3 rounded-md border p-3 sm:grid-cols-2">
                <div>
                  <Label htmlFor={`request-material-${i}`}>Material {i + 1}</Label>
                  <ReferenceSelect
                    id={`request-material-${i}`}
                    kind="materials"
                    value={item.material_id}
                    onChange={(value) =>
                      setItems((v) => v.map((x, j) => (j === i ? { ...x, material_id: value } : x)))
                    }
                  />
                </div>
                <div>
                  <Label htmlFor={`request-quantity-${i}`}>
                    Requested quantity (material stock unit)
                  </Label>
                  <Input
                    id={`request-quantity-${i}`}
                    value={item.quantity}
                    onChange={(e) =>
                      setItems((v) =>
                        v.map((x, j) => (j === i ? { ...x, quantity: e.target.value } : x)),
                      )
                    }
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  disabled={items.length === 1}
                  onClick={() => setItems((v) => v.filter((_, j) => j !== i))}
                >
                  Remove material {i + 1}
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              disabled={items.length >= 50}
              onClick={() => setItems((v) => [...v, { material_id: "", quantity: "" }])}
            >
              Add requested material
            </Button>
            <div className="flex gap-2">
              <Button>Create private link</Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  if (window.confirm("Discard request details?")) setOpen(false);
                }}
              >
                Cancel request
              </Button>
            </div>
          </fieldset>
        </form>
      )}
      {selected && (
        <section className="space-y-3 rounded-lg border bg-card p-4">
          <h2 className="font-semibold">{selected.title} — supplier response</h2>
          <p>{selected.quotation_responses[0]?.remarks || "No general remarks"}</p>
          {selected.items.map((item) => {
            const response = selected.quotation_responses[0]?.lines.find(
              (x) => x.material_id === item.material_id,
            );
            return (
              <div key={item.material_id} className="rounded-md border p-3">
                <h3 className="font-semibold">{item.name}</h3>
                <p>
                  Reference:{" "}
                  {item.reference_price_minor === null
                    ? "Not supplied"
                    : formatInr(item.reference_price_minor)}{" "}
                  / {item.unit}
                </p>
                <p>
                  Suggested:{" "}
                  {response?.unit_price_minor == null
                    ? "No price suggested"
                    : formatInr(response.unit_price_minor)}{" "}
                  · Minimum: {response?.minimum_quantity ?? "Not supplied"} · Valid until:{" "}
                  {response?.valid_until ?? "Not supplied"}
                </p>
                <p>
                  {response?.supplier_fragrance_name} · {response?.remarks}
                </p>
              </div>
            );
          })}
          {selected.status === "submitted" && (
            <>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={accept}
                  onChange={(e) => setAccept(e.target.checked)}
                />
                Accept suggested prices as new quotations (reference prices stay in history)
              </label>
              <Label htmlFor="request-review-notes">Review notes</Label>
              <Textarea
                id="request-review-notes"
                value={notes}
                maxLength={2000}
                onChange={(e) => setNotes(e.target.value)}
              />
              <Button
                disabled={!manage || mutation.isPending}
                onClick={() => {
                  if (
                    window.confirm(
                      accept
                        ? "Approve suggested prices as new quotations?"
                        : "Mark this response reviewed without accepting prices?",
                    )
                  )
                    mutation.mutate({
                      data: {
                        action: "review",
                        id: selected.id,
                        revision: selected.revision,
                        accept_prices: accept,
                        notes,
                      },
                    });
                }}
              >
                Complete review
              </Button>
            </>
          )}
          <Button variant="outline" onClick={() => setSelected(null)}>
            Close response
          </Button>
        </section>
      )}
      <Input
        aria-label="Search quotation requests"
        value={q}
        onChange={(e) => onSearch(e.target.value, 0)}
      />
      {!configured || !view ? (
        <EmptyState icon={FileText} title="Authorized staff access required" />
      ) : list.isPending ? (
        <Skeleton className="h-40" />
      ) : list.isError ? (
        <p role="alert">
          Requests could not be loaded.{" "}
          <Button onClick={() => void list.refetch()}>Try again</Button>
        </p>
      ) : (
        <DataTable
          rows={list.data.rows}
          total={list.data.total}
          rowKey={(r) => r.id}
          page={page}
          pageSize={25}
          onPageChange={(p) => onSearch(q, p)}
          columns={[
            { key: "title", label: "Request", render: (r) => r.title },
            { key: "supplier", label: "Supplier", render: (r) => r.suppliers?.name ?? "Supplier" },
            { key: "status", label: "Status", render: (r) => r.status },
            {
              key: "expires",
              label: "Expires",
              render: (r) =>
                new Date(r.expires_at).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" }),
            },
            {
              key: "actions",
              label: "Actions",
              render: (r) => (
                <div className="flex gap-2">
                  {r.quotation_responses.length > 0 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelected(r);
                        setNotes("");
                        setAccept(false);
                      }}
                    >
                      View response {r.title}
                    </Button>
                  )}
                  {["open", "submitted"].includes(r.status) && (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!manage || mutation.isPending}
                      onClick={() => {
                        if (window.confirm(`Revoke ${r.title}?`))
                          mutation.mutate({
                            data: { action: "revoke", id: r.id, revision: r.revision },
                          });
                      }}
                    >
                      Revoke {r.title}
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
