import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { CalendarDays, MapPin, QrCode } from "lucide-react";

export const Route = createFileRoute("/events")({
  head: () => ({ meta: [{ title: "Events — DrApp" }] }),
  component: Events,
});

const events = [
  { id: "e1", name: "Annual Gala 2026", date: "Mar 14, 2026", venue: "Grand Pacific Hotel", regs: 248, capacity: 300 },
  { id: "e2", name: "Spring Trade Mixer", date: "Apr 22, 2026", venue: "Harbor Pavilion", regs: 86, capacity: 120 },
  { id: "e3", name: "Leadership Summit", date: "May 9, 2026", venue: "Convention Center A", regs: 142, capacity: 180 },
];

function Events() {
  return (
    <div className="p-6 md:p-8 max-w-6xl">
      <PageHeader title="Events" subtitle="Registrations, tickets and QR check-ins." />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {events.map((e) => (
          <Card key={e.id}>
            <CardContent className="p-5">
              <div className="font-semibold mb-1" style={{ fontFamily: "var(--font-display)" }}>{e.name}</div>
              <div className="text-xs text-muted-foreground flex items-center gap-1.5"><CalendarDays className="size-3" /> {e.date}</div>
              <div className="text-xs text-muted-foreground flex items-center gap-1.5 mt-1"><MapPin className="size-3" /> {e.venue}</div>
              <div className="mt-4">
                <div className="flex justify-between text-xs mb-1"><span>Registered</span><span>{e.regs} / {e.capacity}</span></div>
                <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                  <div className="h-full bg-accent" style={{ width: `${(e.regs / e.capacity) * 100}%` }} />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-accent"><QrCode className="size-3.5" /> Check-in ready</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}