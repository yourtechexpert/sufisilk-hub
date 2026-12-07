import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { CatalogueToolsPage } from "@/components/hub/CatalogueToolsPage";
import { recordSearch } from "@/lib/core-records";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/_hub/catalog/tools")({
  validateSearch: recordSearch,
  head: () =>
    pageHead("Catalogue enrichment", "Private SUFISILK catalogue bulk and enrichment controls."),
  component: Tools,
});
function Tools() {
  const route = getRouteApi("/_hub/catalog/tools");
  const { q, page } = route.useSearch();
  const navigate = route.useNavigate();
  return (
    <CatalogueToolsPage
      q={q}
      page={page}
      onSearch={(q, page) => void navigate({ search: { q, page }, replace: true })}
    />
  );
}
