import { createFileRoute } from "@tanstack/react-router";
import { supplierQuoteResponse } from "@/lib/supplier-links.server";
export const Route = createFileRoute("/api/public/supplier-quote")({
  server: {
    handlers: {
      GET: ({ request }) => supplierQuoteResponse(request),
      POST: ({ request }) => supplierQuoteResponse(request),
    },
  },
});
