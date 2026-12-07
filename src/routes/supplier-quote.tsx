import { createFileRoute } from "@tanstack/react-router";
import { SupplierQuotePage } from "@/components/hub/SupplierQuotePage";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/supplier-quote")({
  head: () => ({
    ...pageHead("Supplier quotation", "Private supplier response for SUFISILK."),
    meta: [
      ...pageHead("Supplier quotation", "Private supplier response for SUFISILK.").meta,
      { name: "referrer", content: "no-referrer" },
    ],
  }),
  component: SupplierQuotePage,
});
