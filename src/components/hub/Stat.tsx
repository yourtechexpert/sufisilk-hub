import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function Section({ title, icon: Icon, children, className = "" }: { title: string; icon: LucideIcon; children: ReactNode; className?: string }) {
  return (
    <Card className={`gap-0 py-0 ${className}`}>
      <CardHeader className="flex flex-row items-center gap-2 border-b px-4 py-3">
        <Icon className="size-4 text-muted-foreground" />
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent className="p-4">{children}</CardContent>
    </Card>
  );
}

export function StatusRow({ label, value, tone }: { label: string; value: string; tone: "ok" | "warn" | "off" }) {
  const dot = tone === "ok" ? "bg-success" : tone === "warn" ? "bg-warning" : "bg-muted-foreground/40";
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-1.5 text-sm">
      <span className="truncate">{label}</span>
      <span className="flex items-center gap-1.5 text-muted-foreground">
        <span className={`size-1.5 rounded-full ${dot}`} />
        {value}
      </span>
    </div>
  );
}
