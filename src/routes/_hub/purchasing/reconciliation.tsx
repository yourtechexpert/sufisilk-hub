import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { PurchaseReconciliationPage } from "@/components/hub/PurchaseReconciliationPage";
import { reconciliationSearch } from "@/lib/purchase-reconciliation";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/_hub/purchasing/reconciliation")({
  validateSearch: reconciliationSearch,
  head: () =>
    pageHead(
      "Purchasing reconciliation",
      "Private supplier invoices, returns and payment reconciliation.",
    ),
  component: Reconciliation,
});
function Reconciliation() {
  const route = getRouteApi("/_hub/purchasing/reconciliation");
  const s = route.useSearch();
  const navigate = route.useNavigate();
  const kind = s.kind === "payments" || s.kind === "returns" ? s.kind : "invoices";
  return (
    <PurchaseReconciliationPage
      kind={kind}
      q={s.q}
      page={s.page}
      onSearch={(q, page, kind) => void navigate({ search: { q, page, kind }, replace: true })}
    />
  );
}
