import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { visibleNav, type NavGroup, type NavItem } from "@/lib/nav";
import { useAuth } from "@/lib/auth";
import { Wordmark } from "./Logo";

function itemPath(group: NavGroup, item: NavItem) {
  return item.to ?? `/m/${group.slug}/${item.slug}`;
}

export function HubSidebar() {
  const { staff, configured } = useAuth();
  const groups = visibleNav(staff, configured);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-14 justify-center border-b px-3">
        <Wordmark />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {groups.map((group) => {
              const active = group.items.some((i) => itemPath(group, i) === pathname);
              return (
                <Collapsible
                  key={group.slug}
                  defaultOpen={active || group.slug === "overview"}
                  className="group/collapsible"
                  asChild
                >
                  <SidebarMenuItem>
                    <CollapsibleTrigger asChild>
                      <SidebarMenuButton
                        tooltip={group.title}
                        isActive={active}
                        className="font-medium"
                      >
                        <group.icon />
                        <span>{group.title}</span>
                        <ChevronRight className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-90" />
                      </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {group.items.map((item) => (
                          <SidebarMenuSubItem key={item.slug}>
                            <SidebarMenuSubButton
                              asChild
                              isActive={itemPath(group, item) === pathname}
                            >
                              {item.to ? (
                                <Link to={item.to}>
                                  <span>{item.title}</span>
                                </Link>
                              ) : (
                                <Link
                                  to="/m/$section/$page"
                                  params={{ section: group.slug, page: item.slug }}
                                >
                                  <span className="truncate text-muted-foreground">
                                    {item.title}
                                  </span>
                                  <span className="ml-auto shrink-0 rounded px-1 text-[10px] uppercase tracking-wide text-muted-foreground/70">
                                    Soon
                                  </span>
                                </Link>
                              )}
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ))}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </SidebarMenuItem>
                </Collapsible>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t px-4 py-3 text-[11px] text-muted-foreground group-data-[collapsible=icon]:hidden">
        SUFISILK · Private workspace
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
