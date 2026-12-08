import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { LowStockPage } from "@/components/hub/LowStockPage";
import { pageHead } from "@/lib/page-head";
import { recordSearch } from "@/lib/core-records";
export const Route = createFileRoute("/_hub/inventory/low-stock")({ validateSearch: recordSearch, head: () => pageHead("Low-stock alerts", "Private SUFISILK low-stock alerts."), component: Page });
function Page() {
  const route = getRouteApi("/_hub/inventory/low-stock");
  const { q, page } = route.useSearch(); const navigate = route.useNavigate();
  return <LowStockPage q={q} page={page} onSearch={(q, page) => void navigate({ search: { q, page }, replace: true })} />;
}
