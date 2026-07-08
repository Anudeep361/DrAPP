import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { useApp, useCurrentOrg } from "@/store/app";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Settings — DrApp" }] }),
  component: Settings,
});

function Settings() {
  const org = useCurrentOrg();
  const orgs = useApp((s) => s.orgs);
  return (
    <div className="p-6 md:p-8 max-w-4xl">
      <PageHeader title="Settings" subtitle="Organization, audit, and notification preferences (demo)." />
      <Card><CardContent className="p-6 space-y-4">
        <div>
          <div className="text-xs uppercase text-muted-foreground tracking-wide">Current organization</div>
          <div className="text-lg font-semibold mt-1" style={{ fontFamily: "var(--font-display)" }}>{org.name}</div>
          <div className="text-xs text-muted-foreground">Tier: {org.tier} · ID: <span className="font-mono">{org.id}</span></div>
        </div>
        <div>
          <div className="text-xs uppercase text-muted-foreground tracking-wide mb-2">All tenants ({orgs.length})</div>
          <div className="space-y-1.5">
            {orgs.map((o) => (
              <div key={o.id} className="flex justify-between border-b border-border/60 py-2 text-sm last:border-0">
                <span>{o.name}</span>
                <span className="text-muted-foreground text-xs">{o.tier}</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent></Card>
    </div>
  );
}