import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { useOrgMembers } from "@/store/app";

export const Route = createFileRoute("/membership")({
  head: () => ({ meta: [{ title: "Membership — DrApp" }] }),
  component: Membership,
});

function Membership() {
  const members = useOrgMembers();
  const counts = {
    Active: members.filter((m) => m.status === "Active").length,
    Pending: members.filter((m) => m.status === "Pending").length,
    Expired: members.filter((m) => m.status === "Expired").length,
  };
  return (
    <div className="p-6 md:p-8 max-w-6xl">
      <PageHeader title="Membership" subtitle="Plans, subscriptions and renewal status." />
      <div className="grid grid-cols-3 gap-4 mb-6">
        {(["Active", "Pending", "Expired"] as const).map((k) => (
          <Card key={k}>
            <CardContent className="p-5">
              <div className="text-xs uppercase text-muted-foreground tracking-wide">{k}</div>
              <div className="text-3xl font-semibold mt-1" style={{ fontFamily: "var(--font-display)" }}>{counts[k]}</div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardContent className="p-0">
          <div className="grid grid-cols-12 px-5 py-3 border-b border-border text-[11px] uppercase tracking-wide text-muted-foreground">
            <div className="col-span-5">Member</div>
            <div className="col-span-3">Plan</div>
            <div className="col-span-2">Renews</div>
            <div className="col-span-2 text-right">Status</div>
          </div>
          {members.map((m) => (
            <div key={m.id} className="grid grid-cols-12 items-center px-5 py-3 border-b border-border/60 text-sm last:border-0">
              <div className="col-span-5 font-medium">{m.name}</div>
              <div className="col-span-3 text-muted-foreground">{m.plan}</div>
              <div className="col-span-2 text-muted-foreground tabular-nums">{m.renews}</div>
              <div className="col-span-2 text-right">
                <span className={`text-[11px] px-2 py-0.5 rounded-full ${
                  m.status === "Active" ? "bg-accent/10 text-accent" :
                  m.status === "Pending" ? "bg-secondary text-foreground" :
                  "bg-destructive/10 text-destructive"
                }`}>{m.status}</span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}