import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ShieldAlert } from "lucide-react";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { HubSidebar } from "@/components/hub/HubSidebar";
import { HubHeader } from "@/components/hub/HubHeader";
import { SetupBanner } from "@/components/hub/States";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";

export const Route = createFileRoute("/_hub")({
  component: HubLayout,
});

function HubLayout() {
  const { configured, loading, session, staff, signOut } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  useEffect(() => {
    const value = document.cookie
      .split("; ")
      .find((part) => part.startsWith("sidebar_state="))
      ?.split("=")[1];
    if (value === "true" || value === "false") setSidebarOpen(value === "true");
  }, []);

  useEffect(() => {
    if (configured && !loading && !session) void navigate({ to: "/login" });
  }, [configured, loading, session, navigate]);

  if (configured && (loading || !session)) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Skeleton className="h-8 w-48" />
      </div>
    );
  }

  if (configured && staff?.status !== "active") {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="max-w-md rounded-lg border bg-card p-6 text-center">
          <ShieldAlert className="mx-auto size-8 text-warning" />
          <h1 className="mt-3 text-lg font-semibold">Access pending</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {staff
              ? `Your staff account is ${staff.status}.`
              : "This account is not registered as SUFISILK staff."}{" "}
            An administrator must activate it before you can use the Business Hub.
          </p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={async () => {
              try {
                await signOut();
                void navigate({ to: "/login" });
              } catch {
                toast.error("Sign-out did not complete. Try again.");
              }
            }}
          >
            Sign out
          </Button>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider open={sidebarOpen} onOpenChange={setSidebarOpen}>
      <a
        href="#hub-content"
        className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-background focus:p-3"
      >
        Skip to content
      </a>
      <HubSidebar />
      <SidebarInset className="min-w-0">
        <HubHeader />
        <main
          id="hub-content"
          className="mx-auto min-w-0 w-full max-w-[1400px] space-y-5 p-4 md:p-6"
        >
          {!configured && <SetupBanner />}
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
