import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApp } from "@/store/app";
import { useMemo, useState } from "react";
import { Minus, Plus, Trash2, Receipt, CheckCircle2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/pos")({
  head: () => ({ meta: [{ title: "POS — DrApp" }] }),
  component: POS,
});

function POS() {
  const products = useApp((s) => s.products);
  const cart = useApp((s) => s.cart);
  const addToCart = useApp((s) => s.addToCart);
  const removeFromCart = useApp((s) => s.removeFromCart);
  const clearCart = useApp((s) => s.clearCart);
  const checkout = useApp((s) => s.checkout);
  const [category, setCategory] = useState<string>("All");
  const [query, setQuery] = useState("");
  const [customer, setCustomer] = useState("");
  const [receipt, setReceipt] = useState<{ id: string; total: number } | null>(null);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(products.map((p) => p.category)))],
    [products],
  );
  const filtered = products.filter(
    (p) =>
      (category === "All" || p.category === category) &&
      p.name.toLowerCase().includes(query.toLowerCase()),
  );

  const total = cart.reduce((s, c) => {
    const p = products.find((p) => p.id === c.productId);
    return s + (p?.price ?? 0) * c.qty;
  }, 0);

  const handleCheckout = () => {
    const order = checkout(customer || undefined);
    if (order) {
      setReceipt({ id: order.id, total: order.total });
      setCustomer("");
    }
  };

  return (
    <div className="p-6 md:p-8">
      <PageHeader title="Point of Sale" subtitle="Live register — adds revenue to the dashboard and triggers a 97/2/1 payment split." />

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
        <div>
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <Input placeholder="Search items..." value={query} onChange={(e) => setQuery(e.target.value)} className="sm:max-w-xs" />
            <div className="flex gap-2 flex-wrap">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`px-3 py-1.5 text-xs rounded-md border transition-colors ${
                    category === c
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-card text-foreground border-border hover:bg-secondary"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
            {filtered.map((p) => (
              <button
                key={p.id}
                onClick={() => addToCart(p.id)}
                className="text-left rounded-lg border border-border bg-card hover:border-accent hover:shadow-sm transition-all p-4 group"
              >
                <div className="text-[10px] uppercase tracking-wide text-muted-foreground">{p.category}</div>
                <div className="font-medium mt-1 group-hover:text-accent transition-colors">{p.name}</div>
                <div className="text-sm font-semibold mt-2" style={{ fontFamily: "var(--font-display)" }}>${p.price.toFixed(2)}</div>
              </button>
            ))}
          </div>
        </div>

        <Card className="h-fit sticky top-4">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="font-semibold flex items-center gap-2" style={{ fontFamily: "var(--font-display)" }}>
                <Receipt className="size-4 text-accent" /> Current order
              </div>
              {cart.length > 0 && (
                <button onClick={clearCart} className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-1">
                  <Trash2 className="size-3" /> Clear
                </button>
              )}
            </div>

            {cart.length === 0 ? (
              <div className="text-sm text-muted-foreground py-10 text-center border border-dashed border-border rounded-md">
                Tap an item to add it to the order.
              </div>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {cart.map((ci) => {
                  const p = products.find((p) => p.id === ci.productId)!;
                  return (
                    <div key={ci.productId} className="flex items-center justify-between gap-2 py-1.5 border-b border-border/60 last:border-0">
                      <div className="min-w-0">
                        <div className="text-sm truncate">{p.name}</div>
                        <div className="text-[11px] text-muted-foreground">${p.price.toFixed(2)} ea</div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button size="icon" variant="outline" className="size-7" onClick={() => removeFromCart(ci.productId)}>
                          <Minus className="size-3" />
                        </Button>
                        <span className="w-6 text-center text-sm tabular-nums">{ci.qty}</span>
                        <Button size="icon" variant="outline" className="size-7" onClick={() => addToCart(ci.productId)}>
                          <Plus className="size-3" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mt-4 pt-4 border-t border-border space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>${total.toFixed(2)}</span></div>
              <div className="flex justify-between font-semibold text-base" style={{ fontFamily: "var(--font-display)" }}>
                <span>Total</span><span>${total.toFixed(2)}</span>
              </div>
              {total > 0 && (
                <div className="rounded-md bg-secondary p-3 mt-3 text-[11px] text-muted-foreground space-y-1">
                  <div className="flex justify-between"><span>Merchant (97%)</span><span className="tabular-nums">${(total * 0.97).toFixed(2)}</span></div>
                  <div className="flex justify-between"><span>Association (2%)</span><span className="tabular-nums">${(total * 0.02).toFixed(2)}</span></div>
                  <div className="flex justify-between"><span>Platform (1%)</span><span className="tabular-nums">${(total * 0.01).toFixed(2)}</span></div>
                </div>
              )}
            </div>

            <Input
              placeholder="Customer name (optional)"
              value={customer}
              onChange={(e) => setCustomer(e.target.value)}
              className="mt-3"
            />

            <Button className="w-full mt-3" disabled={cart.length === 0} onClick={handleCheckout}>
              Checkout · ${total.toFixed(2)}
            </Button>
          </CardContent>
        </Card>
      </div>

      <Dialog open={!!receipt} onOpenChange={(o) => !o && setReceipt(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="size-5 text-accent" /> Payment received
            </DialogTitle>
          </DialogHeader>
          {receipt && (
            <div className="text-sm space-y-2">
              <div className="text-muted-foreground">Order <span className="font-mono">#{receipt.id.slice(0, 8)}</span></div>
              <div className="text-2xl font-semibold" style={{ fontFamily: "var(--font-display)" }}>${receipt.total.toFixed(2)}</div>
              <div className="text-xs text-muted-foreground">Split routed across merchant, association and platform. See the Payments tab.</div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setReceipt(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}