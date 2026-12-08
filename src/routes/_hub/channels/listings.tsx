import { createFileRoute } from "@tanstack/react-router";
import { ChannelListingsPage } from "@/components/hub/ChannelListingsPage";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/_hub/channels/listings")({ head: () => pageHead("Product listings", "Private SUFISILK channel product listings."), component: ChannelListingsPage });
