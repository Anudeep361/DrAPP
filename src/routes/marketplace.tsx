import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Star } from "lucide-react";

export const Route = createFileRoute("/marketplace")({
  head: () => ({ meta: [{ title: "Marketplace — DrApp" }] }),
  component: Marketplace,
});

const listings = [
  { id: "v1", vendor: "Northstar Catering", title: "Full-service event catering", price: "from $48/pp", rating: 4.8 },
  { id: "v2", vendor: "Lumen Print Co", title: "Branded signage & banners", price: "from $120", rating: 4.7 },
  { id: "v3", vendor: "MetroAV", title: "AV rental + on-site tech", price: "from $850/day", rating: 4.9 },
  { id: "v4", vendor: "Olive Floral", title: "Centerpieces & arrangements", price: "from $35", rating: 4.6 },
  { id: "v5", vendor: "Ironworks Coffee", title: "Conference coffee service", price: "from $4/cup", rating: 4.8 },
  { id: "v6", vendor: "Beacon Insurance", title: "Event liability coverage", price: "quote", rating: 4.5 },
];

function Marketplace() {
  return (
    <div className="p-6 md:p-8 max-w-6xl">
      <PageHeader title="Marketplace" subtitle="Vetted vendors offering services to association members." />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {listings.map((l) => (
          <Card key={l.id} className="hover:border-accent transition-colors">
            <CardContent className="p-5">
              <div className="text-xs text-muted-foreground">{l.vendor}</div>
              <div className="font-medium mt-1">{l.title}</div>
              <div className="flex items-center justify-between mt-4">
                <div className="text-sm font-semibold" style={{ fontFamily: "var(--font-display)" }}>{l.price}</div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Star className="size-3.5 fill-accent text-accent" /> {l.rating}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}