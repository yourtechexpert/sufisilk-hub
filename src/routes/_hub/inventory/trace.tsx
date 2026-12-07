import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { InventoryTracePage } from "@/components/hub/InventoryTracePage";
import { traceSearch } from "@/lib/inventory-trace";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/_hub/inventory/trace")({
  validateSearch: traceSearch,
  head: () =>
    pageHead(
      "Material lots and counts",
      "Private SUFISILK lot traceability and inventory reconciliation.",
    ),
  component: Trace,
});
function Trace() {
  const route = getRouteApi("/_hub/inventory/trace");
  const s = route.useSearch();
  const navigate = route.useNavigate();
  const kind = s.kind === "counts" || s.kind === "movements" ? s.kind : "lots";
  return (
    <InventoryTracePage
      kind={kind}
      q={s.q}
      page={s.page}
      onSearch={(q, page, kind) => void navigate({ search: { q, page, kind }, replace: true })}
    />
  );
}
