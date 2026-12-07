import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { CoreRecordsPage } from "@/components/hub/CoreRecordsPage";
import { pageHead } from "@/lib/page-head";
import { recordSearch } from "@/lib/core-records";
export const Route = createFileRoute("/_hub/catalog/products")({ validateSearch: recordSearch, head: () => pageHead("Products", "Private SUFISILK product drafts."), component: Products });
function Products() {
  const route = getRouteApi("/_hub/catalog/products");
  const { q, page } = route.useSearch(); const navigate = route.useNavigate();
  return <CoreRecordsPage kind="products" q={q} page={page} onSearch={(query, nextPage) => void navigate({ search: { q: query, page: nextPage }, replace: true })} />;
}