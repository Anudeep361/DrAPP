import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useApp, useOrgPayments } from "@/store/app";
import { Undo2 } from "lucide-react";

export const Route = createFileRoute("/payments")({
  head: () => ({ meta: [{ title: "Payments — DrApp" }] }),
  component: Payments,
});

function Payments() {
  const payments = useOrgPayments();
  const refund = useApp((s) => s.refund);

  const paid = payments.filter((p) => p.status === "Paid");
  const totals = paid.reduce(
    (acc, p) => ({
      gross: acc.gross + p.amount,
      merchant: acc.merchant + p.merchant,
      association: acc.association + p.association,
      platform: acc.platform + p.platform,
    }),
    { gross: 0, merchant: 0, association: 0, platform: 0 },
  );

  const splits = [
    { label: "Merchant payout", pct: "97%", value: totals.merchant, color: "var(--color-chart-1)" },
    { label: "Association share", pct: "2%", value: totals.association, color: "var(--color-chart-2)" },
    { label: "Platform fee", pct: "1%", value: totals.platform, color: "var(--color-chart-4)" },
  ];

  return (
    <div className="p-6 md:p-8 max-w-7xl">
      <PageHeader title="Payments" subtitle="Stripe-style revenue splitting. Every POS sale is routed across three accounts." />

      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-baseline justify-between mb-5">
            <div>
              <div className="text-xs uppercase tracking-wide text-muted-foreground">Gross processed</div>
              <div className="text-3xl font-semibold mt-1" style={{ fontFamily: "var(--font-display)" }}>${totals.gross.toFixed(2)}</div>
            </div>
            <div className="text-xs text-muted-foreground">{paid.length} settled · {payments.length - paid.length} refunded</div>
          </div>

          <div className="space-y-3">
            {splits.map((s) => (
              <div key={s.label}>
                <div className="flex justify-between text-sm mb-1">
                  <span>{s.label} <span className="text-muted-foreground">({s.pct})</span></span>
                  <span className="tabular-nums font-medium">${s.value.toFixed(2)}</span>
                </div>
                <div className="h-2 rounded-full bg-secondary overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: totals.gross ? `${(s.value / totals.gross) * 100}%` : "0%",
                      background: s.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="grid grid-cols-12 px-5 py-3 border-b border-border text-[11px] uppercase tracking-wide text-muted-foreground">
            <div className="col-span-3">Payment</div>
            <div className="col-span-2">Amount</div>
            <div className="col-span-2">Merchant 97%</div>
            <div className="col-span-2">Association 2%</div>
            <div className="col-span-1">Platform 1%</div>
            <div className="col-span-2 text-right">Status</div>
          </div>
          {payments.length === 0 && (
            <div className="p-10 text-center text-sm text-muted-foreground">
              No payments yet. Run a sale in the POS to populate this ledger.
            </div>
          )}
          {payments.map((p) => (
            <div key={p.id} className="grid grid-cols-12 items-center px-5 py-3 border-b border-border/60 text-sm last:border-0">
              <div className="col-span-3">
                <div className="font-mono text-xs">#{p.id.slice(0, 8)}</div>
                <div className="text-[11px] text-muted-foreground">Order #{p.orderId.slice(0, 6)} · {new Date(p.createdAt).toLocaleString()}</div>
              </div>
              <div className="col-span-2 tabular-nums font-medium">${p.amount.toFixed(2)}</div>
              <div className="col-span-2 tabular-nums text-muted-foreground">${p.merchant.toFixed(2)}</div>
              <div className="col-span-2 tabular-nums text-muted-foreground">${p.association.toFixed(2)}</div>
              <div className="col-span-1 tabular-nums text-muted-foreground">${p.platform.toFixed(2)}</div>
              <div className="col-span-2 flex items-center justify-end gap-2">
                <span className={`text-[11px] px-2 py-0.5 rounded-full ${p.status === "Paid" ? "bg-accent/10 text-accent" : "bg-destructive/10 text-destructive"}`}>
                  {p.status}
                </span>
                {p.status === "Paid" && (
                  <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => refund(p.id)}>
                    <Undo2 className="size-3 mr-1" /> Refund
                  </Button>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}