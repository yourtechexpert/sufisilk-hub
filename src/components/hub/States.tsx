import type { LucideIcon } from "lucide-react";
import { DatabaseZap } from "lucide-react";
import type { ReactNode } from "react";
import { connectionConfig } from "@/lib/supabase";

export function EmptyState({
  icon: Icon,
  title,
  children,
  action,
}: {
  icon: LucideIcon;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed px-6 py-10 text-center">
      <div className="mb-3 flex size-10 items-center justify-center rounded-full bg-muted">
        <Icon className="size-5 text-muted-foreground" />
      </div>
      <p className="text-sm font-medium">{title}</p>
      {children && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{children}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function SetupBanner() {
  return (
    <div className="flex flex-wrap items-start gap-3 rounded-lg border border-warning/40 bg-warning/10 px-4 py-3 text-sm">
      <DatabaseZap className="mt-0.5 size-4 shrink-0 text-warning" />
      <div className="min-w-0 flex-1 basis-48">
        <p className="font-medium">
          Setup mode —{" "}
          {connectionConfig.state === "invalid"
            ? "connection configuration invalid"
            : "database not connected"}
        </p>
        <p className="text-muted-foreground">
          The Hub is waiting for authorization to connect the existing SUFISILK database. Sign-in,
          staff data and settings become available once it is connected and the foundation migration
          is reviewed and applied.
        </p>
      </div>
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0 flex-1 basis-48">
        <h1 className="break-words text-xl font-semibold">{title}</h1>
        {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions}
    </div>
  );
}
