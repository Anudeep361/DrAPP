import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useOrgOrders, useOrgPayments, useOrgLeads, useOrgMembers, useCurrentOrg } from "@/store/app";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, DollarSign, ShoppingCart, Users, CalendarDays } from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — DrApp" },
      { name: "description", content: "Association command center: revenue, members, events, pipeline." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const org = useCurrentOrg();
  const orders = useOrgOrders();
  const payments = useOrgPayments();
  const leads = useOrgLeads();
  const members = useOrgMembers();

  const revenue = payments.filter((p) => p.status === "Paid").reduce((s, p) => s + p.amount, 0);
  const assocRev = payments.filter((p) => p.status === "Paid").reduce((s, p) => s + p.association, 0);
  const activeMembers = members.filter((m) => m.status === "Active").length;
  const pipeline = leads.filter((l) => l.stage !== "Closed").reduce((s, l) => s + l.value, 0);

  // Build a simple 7-day revenue chart from payments + a baseline curve
  const days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = d.toLocaleDateString(undefined, { weekday: "short" });
    const dayRev = payments
      .filter((p) => new Date(p.createdAt).toDateString() === d.toDateString())
      .reduce((s, p) => s + p.amount, 0);
    return { day: key, revenue: +(dayRev + 200 + i * 40).toFixed(2) };
  });

  const stats = [
    { label: "Gross Revenue", value: `$${revenue.toFixed(2)}`, icon: DollarSign, hint: `+$${assocRev.toFixed(2)} association share` },
    { label: "Orders", value: orders.length.toString(), icon: ShoppingCart, hint: "POS transactions" },
    { label: "Active Members", value: activeMembers.toString(), icon: Users, hint: `${members.length} total` },
    { label: "Open Pipeline", value: `$${pipeline.toLocaleString()}`, icon: CalendarDays, hint: `${leads.length} contacts` },
  ];

  return (
    <div className="p-6 md:p-8 max-w-7xl">
      <PageHeader
        title={`Welcome to ${org.name}`}
        subtitle="Real-time view of your association's operations across every module."
        action={
          <Button asChild>
            <Link to="/pos">Open POS</Link>
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label} className="border-border/80">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-xs text-muted-foreground uppercase tracking-wide">{s.label}</div>
                  <div className="size-8 rounded-md bg-secondary grid place-items-center">
                    <Icon className="size-4 text-accent" />
                  </div>
                </div>
                <div className="text-2xl font-semibold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>{s.value}</div>
                <div className="text-xs text-muted-foreground mt-1">{s.hint}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base" style={{ fontFamily: "var(--font-display)" }}>Revenue, last 7 days</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={days} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-accent)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="var(--color-accent)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="day" stroke="var(--color-muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                <Area type="monotone" dataKey="revenue" stroke="var(--color-accent)" fill="url(#rev)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base" style={{ fontFamily: "var(--font-display)" }}>Recent payments</CardTitle>
            <Link to="/payments" className="text-xs text-accent flex items-center gap-1">
              View all <ArrowUpRight className="size-3" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {payments.slice(0, 6).map((p) => (
              <div key={p.id} className="flex items-center justify-between border-b border-border/60 pb-2 last:border-0 last:pb-0">
                <div>
                  <div className="text-sm font-medium">${p.amount.toFixed(2)}</div>
                  <div className="text-[11px] text-muted-foreground">Order #{p.orderId.slice(0, 6)} · split 97/2/1</div>
                </div>
                <span className={`text-[11px] px-2 py-0.5 rounded-full ${p.status === "Paid" ? "bg-accent/10 text-accent" : "bg-destructive/10 text-destructive"}`}>{p.status}</span>
              </div>
            ))}
            {payments.length === 0 && (
              <div className="text-sm text-muted-foreground py-6 text-center">
                No payments yet. <Link to="/pos" className="text-accent">Run a POS sale</Link> to populate this feed.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
