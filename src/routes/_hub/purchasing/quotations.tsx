import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { CoreRecordsPage } from "@/components/hub/CoreRecordsPage";
import { pageHead } from "@/lib/page-head";
import { recordSearch } from "@/lib/core-records";
export const Route = createFileRoute("/_hub/purchasing/quotations")({ validateSearch: recordSearch, head: () => pageHead("Supplier quotations", "Private SUFISILK supplier quotations register."), component: Register });
function Register() {
  const route = getRouteApi("/_hub/purchasing/quotations");
  const { q, page } = route.useSearch(); const navigate = route.useNavigate();
  return <CoreRecordsPage kind="supplier_quotations" q={q} page={page} onSearch={(q, page) => void navigate({ search: { q, page }, replace: true })} />;
}
