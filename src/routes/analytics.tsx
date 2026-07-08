import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useApp, useOrgOrders, useOrgPayments, useOrgMembers, useOrgLeads } from "@/store/app";
import {
  BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, Legend,
} from "recharts";

export const Route = createFileRoute("/analytics")({
  head: () => ({ meta: [{ title: "Analytics — DrApp" }] }),
  component: Analytics,
});

function Analytics() {
  const orders = useOrgOrders();
  const payments = useOrgPayments();
  const members = useOrgMembers();
  const leads = useOrgLeads();
  const products = useApp((s) => s.products);

  const revenue = payments.filter((p) => p.status === "Paid").reduce((s, p) => s + p.amount, 0);

  const totals = new Map<string, number>();
  orders.forEach((o) => o.items.forEach((it) => {
    const p = products.find((p) => p.id === it.productId);
    if (p) totals.set(p.name, (totals.get(p.name) ?? 0) + p.price * it.qty);
  }));
  const top = Array.from(totals.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  const stagePie = ["Lead", "Qualified", "Opportunity", "Closed"].map((stage) => ({
    name: stage, value: leads.filter((l) => l.stage === stage).length,
  }));
  const colors = ["var(--color-chart-1)", "var(--color-chart-2)", "var(--color-chart-3)", "var(--color-chart-4)"];

  return (
    <div className="p-6 md:p-8 max-w-7xl">
      <PageHeader title="Analytics" subtitle="Cross-module insights for this organization." />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Revenue", value: `$${revenue.toFixed(2)}` },
          { label: "Orders", value: orders.length },
          { label: "Active members", value: members.filter((m) => m.status === "Active").length },
          { label: "Open leads", value: leads.filter((l) => l.stage !== "Closed").length },
        ].map((s) => (
          <Card key={s.label}><CardContent className="p-5">
            <div className="text-xs uppercase tracking-wide text-muted-foreground">{s.label}</div>
            <div className="text-2xl font-semibold mt-1" style={{ fontFamily: "var(--font-display)" }}>{s.value}</div>
          </CardContent></Card>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base" style={{ fontFamily: "var(--font-display)" }}>Top products by revenue</CardTitle></CardHeader>
          <CardContent className="h-72">
            {top.length === 0 ? (
              <div className="h-full grid place-items-center text-sm text-muted-foreground">Run a POS sale to populate.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={top} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="name" stroke="var(--color-muted-foreground)" fontSize={11} />
                  <YAxis stroke="var(--color-muted-foreground)" fontSize={11} />
                  <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                  <Bar dataKey="value" fill="var(--color-accent)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base" style={{ fontFamily: "var(--font-display)" }}>Pipeline stages</CardTitle></CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={stagePie} dataKey="value" nameKey="name" innerRadius={50} outerRadius={90} paddingAngle={2}>
                  {stagePie.map((_, i) => <Cell key={i} fill={colors[i]} />)}
                </Pie>
                <Legend />
                <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}