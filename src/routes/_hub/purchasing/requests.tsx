import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { QuotationRequestsPage } from "@/components/hub/QuotationRequestsPage";
import { pageHead } from "@/lib/page-head";
import { recordSearch } from "@/lib/core-records";
export const Route = createFileRoute("/_hub/purchasing/requests")({
  validateSearch: recordSearch,
  head: () =>
    pageHead("Quotation requests", "Private SUFISILK supplier quotation links and reviews."),
  component: Requests,
});
function Requests() {
  const route = getRouteApi("/_hub/purchasing/requests");
  const { q, page } = route.useSearch();
  const navigate = route.useNavigate();
  return (
    <QuotationRequestsPage
      q={q}
      page={page}
      onSearch={(q, page) => void navigate({ search: { q, page }, replace: true })}
    />
  );
}
