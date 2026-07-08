import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState, useRef, useEffect } from "react";
import { useApp, useCurrentOrg } from "@/store/app";
import { Send, Sparkles, FileText } from "lucide-react";

export const Route = createFileRoute("/ai")({
  head: () => ({ meta: [{ title: "AI Assistant — DrApp" }] }),
  component: AI,
});

type Msg = { role: "user" | "assistant"; text: string };

const KB = [
  "Member Handbook 2026.pdf",
  "Bylaws & Governance.pdf",
  "Event Sponsorship Tiers.docx",
  "Payment Split Policy.md",
  "Vendor Onboarding Guide.pdf",
];

function reply(q: string, ctx: { orgName: string; revenue: number; members: number; pipeline: number }) {
  const ql = q.toLowerCase();
  if (ql.includes("revenue") || ql.includes("sales"))
    return `${ctx.orgName} has processed $${ctx.revenue.toFixed(2)} in gross revenue. Of that, 2% flows to the association and 1% to the platform per the Payment Split Policy.`;
  if (ql.includes("member"))
    return `You currently have ${ctx.members} active member companies. Renewals appear on the Membership page; pending members are auto-reminded 30/14/7 days before expiry.`;
  if (ql.includes("split") || ql.includes("stripe") || ql.includes("payment"))
    return `Every POS payment is automatically split: merchant 97%, association 2%, platform 1%. See Payment Split Policy.md in the knowledge base.`;
  if (ql.includes("pipeline") || ql.includes("crm") || ql.includes("lead"))
    return `Open pipeline value is $${ctx.pipeline.toLocaleString()}. Move leads through Lead → Qualified → Opportunity → Closed from the CRM kanban.`;
  if (ql.includes("event"))
    return `The next three events are visible on the Events page. Each event supports QR-coded check-ins on arrival.`;
  return `I'm a demo RAG assistant grounded in your association's knowledge base. Try asking about revenue, members, the payment split, or the CRM pipeline.`;
}

function AI() {
  const org = useCurrentOrg();
  const payments = useApp((s) => s.payments.filter((p) => p.orgId === org.id && p.status === "Paid"));
  const members = useApp((s) => s.members.filter((m) => m.orgId === org.id && m.status === "Active").length);
  const leads = useApp((s) => s.leads.filter((l) => l.orgId === org.id && l.stage !== "Closed"));
  const revenue = payments.reduce((s, p) => s + p.amount, 0);
  const pipeline = leads.reduce((s, l) => s + l.value, 0);

  const [msgs, setMsgs] = useState<Msg[]>([
    { role: "assistant", text: `Hi — I'm the ${org.name} assistant. Ask me about revenue, members, the payment split or your pipeline.` },
  ]);
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);

  const send = () => {
    const q = input.trim();
    if (!q) return;
    setInput("");
    setMsgs((m) => [...m, { role: "user", text: q }]);
    setTimeout(() => {
      setMsgs((m) => [...m, { role: "assistant", text: reply(q, { orgName: org.name, revenue, members, pipeline }) }]);
    }, 400);
  };

  return (
    <div className="p-6 md:p-8 max-w-6xl">
      <PageHeader title="AI Assistant" subtitle="Grounded on your association's knowledge base (demo RAG)." />
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4">
        <Card className="flex flex-col h-[600px]">
          <CardContent className="flex-1 overflow-y-auto p-5 space-y-4">
            {msgs.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  m.role === "user" ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"
                }`}>
                  {m.text}
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </CardContent>
          <div className="border-t border-border p-3 flex gap-2">
            <Input
              placeholder="Ask about revenue, members, payment split..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
            />
            <Button onClick={send}><Send className="size-4" /></Button>
          </div>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-3 text-sm font-semibold" style={{ fontFamily: "var(--font-display)" }}>
              <Sparkles className="size-4 text-accent" /> Knowledge base
            </div>
            <div className="space-y-1.5">
              {KB.map((k) => (
                <div key={k} className="flex items-center gap-2 text-xs text-muted-foreground py-1.5 px-2 rounded hover:bg-secondary transition-colors">
                  <FileText className="size-3.5" /> {k}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}