import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApp, useOrgLeads, type Lead } from "@/store/app";
import { ArrowRight, Plus } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/crm")({
  head: () => ({ meta: [{ title: "CRM — DrApp" }] }),
  component: CRM,
});

const STAGES: Lead["stage"][] = ["Lead", "Qualified", "Opportunity", "Closed"];

function CRM() {
  const leads = useOrgLeads();
  const addLead = useApp((s) => s.addLead);
  const advanceLead = useApp((s) => s.advanceLead);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [value, setValue] = useState("");

  const submit = () => {
    if (!name || !company) return;
    addLead({
      name,
      company,
      email: `${name.toLowerCase().replace(/\s+/g, ".")}@${company.toLowerCase().replace(/\s+/g, "")}.com`,
      stage: "Lead",
      value: Number(value) || 0,
    });
    setName(""); setCompany(""); setValue("");
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl">
      <PageHeader title="CRM" subtitle="Lead → Qualified → Opportunity → Closed. Pipeline flows into the dashboard." />

      <Card className="mb-6">
        <CardContent className="p-5 flex flex-col sm:flex-row gap-3 items-end">
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
            <div>
              <label className="text-xs text-muted-foreground">Contact name</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Company</label>
              <Input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Acme Inc" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Deal value ($)</label>
              <Input type="number" value={value} onChange={(e) => setValue(e.target.value)} placeholder="10000" />
            </div>
          </div>
          <Button onClick={submit}><Plus className="size-4 mr-1" /> Add lead</Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {STAGES.map((stage) => {
          const items = leads.filter((l) => l.stage === stage);
          const total = items.reduce((s, l) => s + l.value, 0);
          return (
            <div key={stage} className="rounded-lg border border-border bg-card">
              <div className="px-4 py-3 border-b border-border">
                <div className="text-sm font-semibold" style={{ fontFamily: "var(--font-display)" }}>{stage}</div>
                <div className="text-[11px] text-muted-foreground">{items.length} · ${total.toLocaleString()}</div>
              </div>
              <div className="p-2 space-y-2 min-h-32">
                {items.map((l) => (
                  <div key={l.id} className="rounded-md border border-border/80 p-3 hover:border-accent transition-colors group">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{l.name}</div>
                        <div className="text-[11px] text-muted-foreground truncate">{l.company}</div>
                      </div>
                      {l.stage !== "Closed" && (
                        <button onClick={() => advanceLead(l.id)} className="text-muted-foreground hover:text-accent opacity-60 group-hover:opacity-100">
                          <ArrowRight className="size-4" />
                        </button>
                      )}
                    </div>
                    <div className="mt-2 text-xs font-medium tabular-nums">${l.value.toLocaleString()}</div>
                  </div>
                ))}
                {items.length === 0 && <div className="text-xs text-muted-foreground text-center py-6">Empty</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}