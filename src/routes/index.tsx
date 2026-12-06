import { createFileRoute, redirect } from "@tanstack/react-router";

import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/")({
  head: () => pageHead("Staff access", "Secure staff access to SUFISILK Business Hub."),
  beforeLoad: () => {
    throw redirect({ to: "/login" });
  },
});
