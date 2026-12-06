import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Construction } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { findNav } from "@/lib/nav";

export const Route = createFileRoute("/_hub/m/$section/$page")({
  loader: ({ params }) => {
    const hit = findNav(params.section, params.page);
    if (!hit || hit.item.to) throw notFound();
    return { group: hit.group.title, title: hit.item.title, phase: hit.item.phase ?? "a later phase" };
  },
  head: ({ loaderData }) => ({
    meta: [{ title: `${loaderData?.title ?? "Module"} — SUFISILK Business Hub` }, { name: "robots", content: "noindex" }],
  }),
  component: FutureModule,
  notFoundComponent: () => <p className="text-sm text-muted-foreground">This module does not exist.</p>,
  errorComponent: () => <p className="text-sm text-destructive">This module could not load.</p>,
});

function FutureModule() {
  const { group, title, phase } = Route.useLoaderData();
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed px-6 py-16 text-center">
      <Construction className="size-8 text-muted-foreground" />
      <Badge variant="secondary" className="mt-4">{phase}</Badge>
      <h1 className="mt-3 text-xl font-semibold">{title}</h1>
      <p className="mt-1 max-w-md text-sm text-muted-foreground">
        {group} › {title} is not yet available. It is part of the planned Business Hub structure and will be built in {phase}.
      </p>
      <Button asChild variant="outline" className="mt-5"><Link to="/dashboard">Back to dashboard</Link></Button>
    </div>
  );
}
