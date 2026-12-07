import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Boxes } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { useDebounced } from "@/hooks/use-debounced";
import {
  listInventoryTrace,
  inventoryTraceAction,
  listCountLots,
} from "@/lib/inventory-trace.functions";
import { traceAction, type TraceRow } from "@/lib/inventory-trace";
import { PageHeader, EmptyState } from "./States";
import { DataTable } from "./DataTable";
import { ReferenceSelect } from "./ReferenceSelect";
import { UnsavedChangesDialog } from "./UnsavedChangesDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
export function InventoryTracePage({
  kind,
  q,
  page,
  onSearch,
}: {
  kind: "lots" | "counts" | "movements";
  q: string;
  page: number;
  onSearch: (q: string, page: number, kind: string) => void;
}) {
  const { staff, configured } = useAuth();
  const qc = useQueryClient();
  const get = useServerFn(listInventoryTrace);
  const save = useServerFn(inventoryTraceAction);
  const getLots = useServerFn(listCountLots);
  const term = useDebounced(q.slice(0, 100));
  const [mode, setMode] = useState<"enable" | "count" | "approve" | "reject" | null>(null);
  const [selected, setSelected] = useState<TraceRow | null>(null);
  const [material, setMaterial] = useState("");
  const [warehouse, setWarehouse] = useState("");
  const [lot, setLot] = useState("");
  const [lotFilter, setLotFilter] = useState("");
  const lotTerm = useDebounced(lotFilter.slice(0, 100));
  const [quantity, setQuantity] = useState("");
  const [notes, setNotes] = useState("");
  const [key, setKey] = useState("");
  const [error, setError] = useState("");
  const view = can(staff, "inventory.view"),
    manage = can(staff, "inventory.manage"),
    adjust = can(staff, "inventory.adjust");
  const list = useQuery({
    queryKey: ["inventory-trace", staff?.user_id, kind, term, page],
    enabled: configured && view,
    queryFn: () => get({ data: { kind, q: term, page } }),
  });
  const choices = useQuery({
    queryKey: ["lot-choices", staff?.user_id, material, lotTerm],
    enabled: configured && view && !!material && mode === "count",
    queryFn: () => getLots({ data: { material_id: material, q: lotTerm } }),
  });
  const mutation = useMutation({
    mutationFn: save,
    onSuccess: () => {
      setMode(null);
      setError("");
      toast.success("Inventory trace action saved");
      for (const key of [
        "inventory-trace",
        "operations",
        "core",
        "audit_logs",
        "business-summary",
        "reports",
        "lot-choices",
      ])
        void qc.invalidateQueries({ queryKey: [key] });
    },
    onError: (e) => setError(e.message),
  });
  function open(next: NonNullable<typeof mode>, r?: TraceRow) {
    setMode(next);
    setSelected(r ?? null);
    setMaterial("");
    setWarehouse("");
    setLot("");
    setQuantity("");
    setNotes("");
    setKey(crypto.randomUUID());
    setError("");
  }
  function submit() {
    const parsed = traceAction.safeParse(
      mode === "enable"
        ? { action: mode, material_id: material }
        : mode === "count"
          ? {
              action: mode,
              operation_key: key,
              material_id: material,
              warehouse_id: warehouse,
              lot_id: lot,
              counted_quantity: quantity,
              reason: notes,
            }
          : { action: mode, id: selected?.id, revision: selected?.revision, notes },
    );
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check trace details");
      return;
    }
    mutation.mutate({ data: parsed.data });
  }
  return (
    <>
      <PageHeader
        title="Material lots and stock counts"
        description="Opt-in lot tracking starts only at zero stock. Enter supplier lot codes at receipt; received lots start in quarantine. Production uses only quality-approved, unexpired lots, oldest expiry first. Counts refuse posting if stock changed since the snapshot."
        actions={
          <div className="flex gap-2">
            <Button disabled={!manage || !!mode} onClick={() => open("enable")}>
              Enable material lot tracking
            </Button>
            <Button variant="outline" disabled={!adjust || !!mode} onClick={() => open("count")}>
              Record physical count
            </Button>
          </div>
        }
      />
      <div className="flex gap-2">
        {(["lots", "counts", "movements"] as const).map((tab) => (
          <Button
            key={tab}
            disabled={!!mode}
            variant={tab === kind ? "default" : "outline"}
            onClick={() => onSearch("", 0, tab)}
          >
            {tab === "lots"
              ? "Supplier lots"
              : tab === "counts"
                ? "Physical counts"
                : "Lot traceability"}
          </Button>
        ))}
      </div>
      <UnsavedChangesDialog
        dirty={!!mode}
        description="Unsaved count or quality details will be lost."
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
            {mode === "enable"
              ? "Enable lot tracking"
              : mode === "count"
                ? "Physical stock count"
                : `${mode} ${selected?.name}`}
          </h2>
          <fieldset disabled={mutation.isPending} className="space-y-4">
            {mode === "enable" || mode === "count" ? (
              <>
                <Label htmlFor="trace-material">Material</Label>
                <ReferenceSelect
                  id="trace-material"
                  kind="materials"
                  value={material}
                  onChange={(v) => {
                    setMaterial(v);
                    setLot("");
                  }}
                />
                {mode === "enable" ? (
                  <p className="text-sm">
                    All warehouses must have zero stock for this material. Future receipts require a
                    supplier lot code. This setting is not silently reversed.
                  </p>
                ) : (
                  <>
                    <Label htmlFor="trace-warehouse">Counted warehouse</Label>
                    <ReferenceSelect
                      id="trace-warehouse"
                      kind="warehouses"
                      value={warehouse}
                      onChange={setWarehouse}
                    />
                    <Label htmlFor="count-lot-filter">Filter lot codes (up to 50 matches)</Label>
                    <Input
                      id="count-lot-filter"
                      value={lotFilter}
                      onChange={(e) => setLotFilter(e.target.value)}
                    />
                    <Label htmlFor="trace-lot">Lot (required for tracked materials)</Label>
                    <select
                      id="trace-lot"
                      className="h-9 w-full rounded-md border bg-background px-3"
                      value={lot}
                      onChange={(e) => setLot(e.target.value)}
                    >
                      <option value="">No lot — untracked material only</option>
                      {lot && !choices.data?.some((r) => r.id === lot) && (
                        <option value={lot}>Current lot selection</option>
                      )}
                      {choices.data?.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.lot_code}
                        </option>
                      ))}
                    </select>
                    <Label htmlFor="trace-quantity">
                      Physically counted quantity (stock unit, zero allowed)
                    </Label>
                    <Input
                      id="trace-quantity"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                    />
                    <Label htmlFor="trace-reason">Count reason / evidence</Label>
                    <Input
                      id="trace-reason"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </>
                )}
              </>
            ) : (
              <>
                <Label htmlFor="trace-quality">Quality inspection notes</Label>
                <Input
                  id="trace-quality"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </>
            )}
            <div className="flex gap-2">
              <Button>{mutation.isPending ? "Saving…" : "Save trace action"}</Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  if (window.confirm("Discard these details?")) setMode(null);
                }}
              >
                Cancel trace action
              </Button>
            </div>
          </fieldset>
        </form>
      )}
      <Input
        aria-label="Search material trace records"
        value={q}
        onChange={(e) => onSearch(e.target.value, 0, kind)}
        placeholder={kind === "counts" ? "Search count reasons" : "Search supplier lot code"}
      />
      {!configured || !view ? (
        <EmptyState icon={Boxes} title="Authorized staff access required" />
      ) : list.isPending ? (
        <Skeleton className="h-40" />
      ) : list.isError ? (
        <p role="alert">
          Trace records could not be loaded.{" "}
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
            { key: "name", label: "Lot", render: (r) => r.name },
            { key: "material", label: "Material", render: (r) => r.material },
            {
              key: "warehouse",
              label: "Warehouse / quantity",
              render: (r) => `${r.warehouse} ${r.quantity} ${r.unit}`,
            },
            { key: "status", label: "Status / movement", render: (r) => r.status },
            {
              key: "date",
              label: kind === "lots" ? "Expiry" : "Date",
              render: (r) => r.date.slice(0, 10),
            },
            {
              key: "notes",
              label: "Notes / source record",
              render: (r) => (
                <span className="break-all">
                  {r.notes} {r.source}
                </span>
              ),
            },
            {
              key: "actions",
              label: "Actions",
              render: (r) => (
                <div className="flex flex-wrap gap-2">
                  {kind === "lots" &&
                    (["approve", "reject"] as const).map((action) => (
                      <Button
                        key={action}
                        size="sm"
                        variant="outline"
                        disabled={!manage || !!mode}
                        onClick={() => open(action, r)}
                      >
                        {action} lot {r.name}
                      </Button>
                    ))}
                  {kind === "counts" &&
                    r.status === "draft" &&
                    (["post", "cancel"] as const).map((action) => (
                      <Button
                        key={action}
                        size="sm"
                        variant="outline"
                        disabled={!adjust || mutation.isPending || !!mode}
                        onClick={() => {
                          if (window.confirm(`${action} count for ${r.material}?`))
                            mutation.mutate({
                              data: {
                                action,
                                id: r.id,
                                revision: r.revision,
                                operation_key: crypto.randomUUID(),
                              },
                            });
                        }}
                      >
                        {action} count {r.name}
                      </Button>
                    ))}
                </div>
              ),
            },
          ]}
        />
      )}
    </>
  );
}
