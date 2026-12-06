import { pageHead } from "@/lib/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { Bell } from "lucide-react";
import { EmptyState, PageHeader } from "@/components/hub/States";

export const Route = createFileRoute("/_hub/notifications")({
  head: () => pageHead("Notifications", "Private SUFISILK internal notification availability."),
  component: () => (
    <>
      <PageHeader
        title="Notifications"
        description="Alerts about stock, orders and system events."
      />
      <EmptyState icon={Bell} title="Notifications not available yet">
        Persistent alerts require the existing database connection and reviewed notification schema.
      </EmptyState>
    </>
  ),
});
