import { createFileRoute } from "@tanstack/react-router";
import { AccessGate } from "@/components/hub/AccessGate";
import { ChannelPricesPage } from "@/components/hub/ChannelPricesPage";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/_hub/catalog/channel-prices")({
  head: () => pageHead("Channel prices", "Private SUFISILK retail, wholesale and marketplace prices."),
  component: () => <AccessGate permission="catalog.view"><ChannelPricesPage /></AccessGate>,
});
