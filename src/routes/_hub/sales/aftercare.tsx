import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { SalesAftercarePage } from "@/components/hub/SalesAftercarePage";
import { reconciliationSearch } from "@/lib/purchase-reconciliation";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/_hub/sales/aftercare")({
  validateSearch: reconciliationSearch,
  head: () => pageHead("Returns and COD", "Private SUFISILK returns, RTO and COD reconciliation."),
  component: Aftercare,
});
function Aftercare() {
  const route = getRouteApi("/_hub/sales/aftercare");
  const s = route.useSearch();
  const navigate = route.useNavigate();
  return (
    <SalesAftercarePage
      q={s.q}
      page={s.page}
      kind={s.kind === "cod" ? "cod" : "returns"}
      onSearch={(q, page, kind) => void navigate({ search: { q, page, kind }, replace: true })}
    />
  );
}
