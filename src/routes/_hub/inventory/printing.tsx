import { createFileRoute } from "@tanstack/react-router";
import { AccessGate } from "@/components/hub/AccessGate";
import { BarcodePrinting } from "@/components/hub/BarcodePrinting";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/_hub/inventory/printing")({
  head: () => pageHead("Barcode & printing", "Private SUFISILK internal Code 128 label generation and print preparation."),
  component: () => <AccessGate permission="inventory.print"><BarcodePrinting /></AccessGate>,
});