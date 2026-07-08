import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Users,
  ShoppingCart,
  CreditCard,
  BadgeCheck,
  CalendarDays,
  Store,
  Sparkles,
  BarChart3,
  Settings,
  Building2,
  ChevronDown,
} from "lucide-react";
import { useApp, useCurrentOrg } from "@/store/app";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/crm", label: "CRM", icon: Users },
  { to: "/pos", label: "POS", icon: ShoppingCart },
  { to: "/payments", label: "Payments", icon: CreditCard },
  { to: "/membership", label: "Membership", icon: BadgeCheck },
  { to: "/events", label: "Events", icon: CalendarDays },
  { to: "/marketplace", label: "Marketplace", icon: Store },
  { to: "/ai", label: "AI Assistant", icon: Sparkles },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

export function AppShell() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const orgs = useApp((s) => s.orgs);
  const setOrg = useApp((s) => s.setOrg);
  const org = useCurrentOrg();

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground" style={{ fontFamily: "var(--font-sans)" }}>
      <aside className="hidden md:flex w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border">
        <div className="px-5 py-5 border-b border-sidebar-border">
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-md bg-sidebar-primary text-sidebar-primary-foreground grid place-items-center font-bold" style={{ fontFamily: "var(--font-display)" }}>
              D
            </div>
            <div>
              <div className="text-sm font-semibold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>DrApp</div>
              <div className="text-[11px] opacity-70 -mt-0.5">Association OS</div>
            </div>
          </div>
        </div>
        <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
          {nav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.to || (item.to !== "/" && pathname.startsWith(item.to));
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
                }`}
              >
                <Icon className="size-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="px-4 py-4 border-t border-sidebar-border text-[11px] opacity-70">
          v0.1 · Demo mode
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-border bg-card flex items-center justify-between px-4 md:px-6 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-2 rounded-md border border-border px-3 py-1.5 text-sm hover:bg-secondary transition-colors">
                <Building2 className="size-4 text-muted-foreground" />
                <span className="font-medium truncate max-w-[220px]">{org.name}</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-accent text-accent-foreground">{org.tier}</span>
                <ChevronDown className="size-3.5 text-muted-foreground" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-72">
                <DropdownMenuLabel>Switch organization</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {orgs.map((o) => (
                  <DropdownMenuItem key={o.id} onClick={() => setOrg(o.id)}>
                    <Building2 className="size-4 mr-2" />
                    <div className="flex-1">
                      <div className="text-sm">{o.name}</div>
                      <div className="text-[11px] text-muted-foreground">{o.tier}</div>
                    </div>
                    {o.id === org.id && <BadgeCheck className="size-4 text-accent" />}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="hidden sm:inline">Multi-tenant demo</span>
            <div className="size-8 rounded-full bg-primary text-primary-foreground grid place-items-center text-xs font-semibold">AD</div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>{title}</h1>
        {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}