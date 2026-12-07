import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { CoreRecordsPage } from "@/components/hub/CoreRecordsPage";
import { pageHead } from "@/lib/page-head";
import { recordSearch } from "@/lib/core-records";
export const Route = createFileRoute("/_hub/sales/customers")({ validateSearch: recordSearch, head: () => pageHead("Customers", "Private SUFISILK customers register."), component: Register });
function Register() {
  const route = getRouteApi("/_hub/sales/customers");
  const { q, page } = route.useSearch(); const navigate = route.useNavigate();
  return <CoreRecordsPage kind="customers" q={q} page={page} onSearch={(q, page) => void navigate({ search: { q, page }, replace: true })} />;
}
