import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { Construction } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/page-head";
import { AccessGate } from "@/components/hub/AccessGate";
import { findNav, navPermission } from "@/lib/nav";

export const Route = createFileRoute("/_hub/m/$section/$page")({
  loader: ({ params }) => {
    const hit = findNav(params.section, params.page);
    if (!hit) throw notFound();
    if (hit.item.to) throw redirect({href:hit.item.to,statusCode:301});
    return {
      group: hit.group.title,
      title: hit.item.title,
      phase: hit.item.phase ?? "a later phase",
      permission: navPermission(hit.group, hit.item),
    };
  },
  head: ({ loaderData }) =>
    pageHead(
      loaderData?.title ?? "Future module",
      `SUFISILK ${loaderData?.title ?? "module"} availability.`,
    ),
  component: FutureModule,
  notFoundComponent: () => (
    <p className="text-sm text-muted-foreground">This module does not exist.</p>
  ),
  errorComponent: () => <p className="text-sm text-destructive">This module could not load.</p>,
});

function FutureModule() {
  const { group, title, permission } = Route.useLoaderData();
  const content = (
    <div className="flex flex-col items-center rounded-lg border border-dashed px-6 py-16 text-center">
      <Construction className="size-8 text-muted-foreground" />
      <h1 className="mt-3 text-xl font-semibold">{title}</h1>
      <p className="mt-1 max-w-md text-sm text-muted-foreground">
        {group} › {title} is not yet available.
      </p>
      <Button asChild variant="outline" className="mt-5">
        <Link to="/dashboard">Back to dashboard</Link>
      </Button>
    </div>
  );
  return permission ? <AccessGate permission={permission}>{content}</AccessGate> : content;
}
