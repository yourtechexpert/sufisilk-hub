import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { ShieldAlert } from "lucide-react";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { HubSidebar } from "@/components/hub/HubSidebar";
import { HubHeader } from "@/components/hub/HubHeader";
import { SetupBanner } from "@/components/hub/States";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_hub")({
  component: HubLayout,
});

function HubLayout() {
  const { configured, loading, session, staff, signOut } = useAuth();
  const navigate = useNavigate();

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
        <div className="max-w-md rounded-xl border bg-card p-6 text-center">
          <ShieldAlert className="mx-auto size-8 text-warning" />
          <h1 className="mt-3 text-lg font-semibold">Access pending</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {staff ? `Your staff account is ${staff.status}.` : "This account is not registered as SUFISILK staff."} An
            administrator must activate it before you can use the Business Hub.
          </p>
          <Button variant="outline" className="mt-4" onClick={async () => { await signOut(); void navigate({ to: "/login" }); }}>
            Sign out
          </Button>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <HubSidebar />
      <SidebarInset>
        <HubHeader />
        <main className="mx-auto w-full max-w-[1400px] space-y-5 p-4 md:p-6">
          {!configured && <SetupBanner />}
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
