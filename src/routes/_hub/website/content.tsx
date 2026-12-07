import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { CoreRecordsPage } from "@/components/hub/CoreRecordsPage";
import { pageHead } from "@/lib/page-head";
import { recordSearch } from "@/lib/core-records";
export const Route = createFileRoute("/_hub/website/content")({ validateSearch: recordSearch, head: () => pageHead("Website content", "Private SUFISILK content drafts, reviewed publication, scheduling and version recovery."), component: Content });
function Content() {
  const route = getRouteApi("/_hub/website/content");
  const { q, page } = route.useSearch(); const navigate = route.useNavigate();
  return <CoreRecordsPage kind="cms_entries" q={q} page={page} onSearch={(query, nextPage) => void navigate({ search: { q: query, page: nextPage }, replace: true })} />;
}