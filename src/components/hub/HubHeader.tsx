import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Bell, LogOut, Moon, Search, Settings, Sun, User } from "lucide-react";
import { useEffect, useState } from "react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { NAV, visibleNav } from "@/lib/nav";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { ROLE_LABELS } from "@/lib/permissions";
import { useBusinessSummary } from "./BusinessSummary";
import { toast } from "sonner";

function Crumbs() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  let crumbs: string[] = [];
  for (const g of NAV)
    for (const i of g.items) {
      const p = i.to ?? `/m/${g.slug}/${i.slug}`;
      if (p === pathname && crumbs.length === 0) crumbs = [g.title, i.title];
    }
  if (crumbs.length === 0) crumbs = ["Hub"];
  return (
    <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-sm sm:flex">
      {crumbs.map((c, i) => (
        <span key={c} className="flex min-w-0 items-center gap-1.5">
          {i > 0 && <span className="text-muted-foreground/50">/</span>}
          <span
            className={
              i === crumbs.length - 1 ? "truncate font-medium" : "truncate text-muted-foreground"
            }
          >
            {c}
          </span>
        </span>
      ))}
    </nav>
  );
}

export function HubHeader() {
  const { theme, toggle } = useTheme();
  const summary = useBusinessSummary();
  const { staff, session, signOut, configured } = useAuth();
  const [open, setOpen] = useState(false);
  const groups = visibleNav(staff, configured);
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const email = staff?.email ?? session?.user.email ?? "Not signed in";
  const initials = staff || session ? (staff?.full_name ?? email).slice(0, 2).toUpperCase() : null;

  return (
    <header className="sticky top-0 z-20 flex min-h-14 flex-wrap items-center gap-2 border-b bg-background/95 px-3 py-2 backdrop-blur">
      <SidebarTrigger />
      <Separator orientation="vertical" className="h-5" />
      <Crumbs />
      <div className="ml-auto flex max-w-full flex-wrap items-center justify-end gap-1">
        <Button
          variant="outline"
          size="sm"
          className="h-8 w-9 justify-start gap-2 bg-transparent px-2 text-muted-foreground sm:w-56"
          onClick={() => setOpen(true)}
          aria-label="Search the Hub"
        >
          <Search className="size-4" />
          <span className="hidden sm:inline">Search the Hub…</span>
          <kbd className="ml-auto hidden rounded border px-1 text-[10px] sm:inline">Ctrl K</kbd>
        </Button>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-8"
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell className="size-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80 max-w-[calc(100vw-2rem)] p-0">
            <div className="border-b px-4 py-2.5 text-sm font-medium">Notifications</div>
            <p className="px-4 py-6 text-center text-sm text-muted-foreground">
              {summary.isError ? "Notifications could not be checked." : summary.data ? `${summary.data.unread_notifications} unread notifications` : "Loading notification count…"}
            </p>
            <Link to="/notifications" search={{q:"",page:0}} className="block border-t px-4 py-3 text-sm text-primary">View notifications</Link>
          </PopoverContent>
        </Popover>
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          onClick={toggle}
          aria-label="Toggle dark mode"
          title="Toggle dark mode"
        >
          {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-8 rounded-full"
              aria-label="Profile menu"
            >
              <span className="flex size-7 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">
                {initials ?? <User className="size-3.5" />}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuLabel className="font-normal">
              <div className="truncate text-sm font-medium">{staff?.full_name ?? email}</div>
              <div className="truncate text-xs text-muted-foreground">
                {staff?.role
                  ? ROLE_LABELS[staff.role]
                  : configured
                    ? "No role assigned"
                    : "Setup mode"}
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/profile">
                <User /> Your profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/settings">
                <Settings /> System settings
              </Link>
            </DropdownMenuItem>
            {session && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={async () => {
                    try {
                      await signOut();
                      void navigate({ to: "/login" });
                    } catch {
                      toast.error("Sign-out did not complete. Try again.");
                    }
                  }}
                >
                  <LogOut /> Sign out
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Search pages and modules…" />
        <CommandList>
          <CommandEmpty>No matching pages.</CommandEmpty>
          {groups.map((g) => (
            <CommandGroup key={g.slug} heading={g.title}>
              {g.items.map((i) => (
                <CommandItem
                  key={i.slug}
                  value={`${g.title} ${i.title}`}
                  onSelect={() => {
                    setOpen(false);
                    if (i.to) void navigate({ to: i.to });
                    else
                      void navigate({
                        to: "/m/$section/$page",
                        params: { section: g.slug, page: i.slug },
                      });
                  }}
                >
                  {i.title}
                  {!i.to && (
                    <span className="ml-auto text-xs text-muted-foreground">Not available</span>
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </CommandList>
      </CommandDialog>
    </header>
  );
}
