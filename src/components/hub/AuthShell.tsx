import type { ReactNode } from "react";
import { LogoMark } from "./Logo";
import { useAuth } from "@/lib/auth";
import { SetupBanner } from "./States";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  const { configured } = useAuth();
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 px-4 py-10">
      <div className="min-w-0 w-full max-w-sm break-words">
        <div className="mb-6 flex flex-col items-center text-center">
          <LogoMark className="size-10" />
          <div className="mt-3 font-display text-xl font-semibold tracking-[0.18em]">SUFISILK</div>
          <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Business Hub</div>
        </div>
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h1 className="text-lg font-semibold">{title}</h1>
          <p className="mb-5 mt-1 text-sm text-muted-foreground">{subtitle}</p>
          {children}
        </div>
        {!configured && <div className="mt-4"><SetupBanner /></div>}
        <p className="mt-6 text-center text-xs text-muted-foreground">Staff access only. Accounts are created by an administrator.</p>
      </div>
    </div>
  );
}
