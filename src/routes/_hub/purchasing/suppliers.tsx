import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { CoreRecordsPage } from "@/components/hub/CoreRecordsPage";
import { pageHead } from "@/lib/page-head";
import { recordSearch } from "@/lib/core-records";
export const Route = createFileRoute("/_hub/purchasing/suppliers")({ validateSearch: recordSearch, head: () => pageHead("Suppliers", "Private SUFISILK supplier records."), component: Suppliers });
function Suppliers() {
  const route = getRouteApi("/_hub/purchasing/suppliers");
  const { q, page } = route.useSearch(); const navigate = route.useNavigate();
  return <CoreRecordsPage kind="suppliers" q={q} page={page} onSearch={(query, nextPage) => void navigate({ search: { q: query, page: nextPage }, replace: true })} />;
}