import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { CoreRecordsPage } from "@/components/hub/CoreRecordsPage";
import { pageHead } from "@/lib/page-head";
import { recordSearch } from "@/lib/core-records";
export const Route = createFileRoute("/_hub/manufacturing/materials")({ validateSearch: recordSearch, head: () => pageHead("Raw materials", "Private SUFISILK raw material and packaging register."), component: Materials });
function Materials() {
  const route = getRouteApi("/_hub/manufacturing/materials");
  const { q, page } = route.useSearch(); const navigate = route.useNavigate();
  return <CoreRecordsPage kind="materials" q={q} page={page} onSearch={(query, nextPage) => void navigate({ search: { q: query, page: nextPage }, replace: true })} />;
}