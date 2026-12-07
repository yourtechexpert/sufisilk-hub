import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { DocumentsPage } from "@/components/hub/DocumentsPage";
import { reconciliationSearch } from "@/lib/purchase-reconciliation";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/_hub/sales/documents")({
  validateSearch: reconciliationSearch,
  head: () =>
    pageHead(
      "Invoices and documents",
      "Private SUFISILK invoice documents and legal configuration.",
    ),
  component: Documents,
});
function Documents() {
  const route = getRouteApi("/_hub/sales/documents");
  const s = route.useSearch();
  const navigate = route.useNavigate();
  return (
    <DocumentsPage
      q={s.q}
      page={s.page}
      kind={s.kind === "credits" ? "credits" : "invoices"}
      onSearch={(q, page, kind) => void navigate({ search: { q, page, kind }, replace: true })}
    />
  );
}
