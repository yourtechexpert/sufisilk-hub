import { createFileRoute } from "@tanstack/react-router";
import { Bell } from "lucide-react";
import { EmptyState, PageHeader } from "@/components/hub/States";

export const Route = createFileRoute("/_hub/notifications")({
  head: () => ({ meta: [{ title: "Notifications — SUFISILK Business Hub" }, { name: "robots", content: "noindex" }] }),
  component: () => (
    <>
      <PageHeader title="Notifications" description="Alerts about stock, orders and system events." />
      <EmptyState icon={Bell} title="No notifications">You're all caught up.</EmptyState>
    </>
  ),
});
