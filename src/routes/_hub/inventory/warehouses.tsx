import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { CoreRecordsPage } from "@/components/hub/CoreRecordsPage";
import { pageHead } from "@/lib/page-head";
import { recordSearch } from "@/lib/core-records";
export const Route = createFileRoute("/_hub/inventory/warehouses")({ validateSearch: recordSearch, head: () => pageHead("Warehouses", "Private SUFISILK warehouses register."), component: Register });
function Register() {
  const route = getRouteApi("/_hub/inventory/warehouses");
  const { q, page } = route.useSearch(); const navigate = route.useNavigate();
  return <CoreRecordsPage kind="warehouses" q={q} page={page} onSearch={(q, page) => void navigate({ search: { q, page }, replace: true })} />;
}
