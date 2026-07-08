import { create } from "zustand";

export type Org = { id: string; name: string; tier: string };
export type Product = { id: string; name: string; price: number; category: string };
export type CartItem = { productId: string; qty: number };
export type Payment = {
  id: string;
  orderId: string;
  orgId: string;
  amount: number;
  merchant: number;
  association: number;
  platform: number;
  status: "Paid" | "Refunded";
  createdAt: number;
};
export type Order = {
  id: string;
  orgId: string;
  items: CartItem[];
  total: number;
  status: "Pending" | "Paid" | "Completed";
  customer?: string;
  createdAt: number;
};
export type Lead = {
  id: string;
  orgId: string;
  name: string;
  company: string;
  email: string;
  stage: "Lead" | "Qualified" | "Opportunity" | "Closed";
  value: number;
};
export type Member = {
  id: string;
  orgId: string;
  name: string;
  plan: string;
  status: "Active" | "Expired" | "Pending";
  renews: string;
};

type State = {
  orgs: Org[];
  currentOrgId: string;
  products: Product[];
  orders: Order[];
  payments: Payment[];
  leads: Lead[];
  members: Member[];
  cart: CartItem[];
  setOrg: (id: string) => void;
  addToCart: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  checkout: (customer?: string) => Order | null;
  refund: (paymentId: string) => void;
  addLead: (lead: Omit<Lead, "id" | "orgId">) => void;
  advanceLead: (id: string) => void;
};

const PRODUCTS: Product[] = [
  { id: "p1", name: "Espresso", price: 3.5, category: "Drinks" },
  { id: "p2", name: "Cappuccino", price: 4.75, category: "Drinks" },
  { id: "p3", name: "Iced Latte", price: 5.25, category: "Drinks" },
  { id: "p4", name: "Cold Brew", price: 4.5, category: "Drinks" },
  { id: "p5", name: "Croissant", price: 3.95, category: "Bakery" },
  { id: "p6", name: "Blueberry Muffin", price: 3.25, category: "Bakery" },
  { id: "p7", name: "Avocado Toast", price: 9.5, category: "Food" },
  { id: "p8", name: "Club Sandwich", price: 12.0, category: "Food" },
  { id: "p9", name: "Quinoa Bowl", price: 13.5, category: "Food" },
  { id: "p10", name: "Membership Fee – Annual", price: 250, category: "Membership" },
  { id: "p11", name: "Event Ticket – Gala", price: 150, category: "Events" },
  { id: "p12", name: "Branded Tote Bag", price: 18, category: "Merch" },
];

const ORGS: Org[] = [
  { id: "org-1", name: "Northwind Trade Association", tier: "Enterprise" },
  { id: "org-2", name: "Pacific Restaurateurs Guild", tier: "Pro" },
  { id: "org-3", name: "Coastal Tech Alliance", tier: "Pro" },
];

const seedLeads: Lead[] = [
  { id: "l1", orgId: "org-1", name: "Sarah Chen", company: "Acme Foods", email: "sarah@acme.co", stage: "Qualified", value: 18000 },
  { id: "l2", orgId: "org-1", name: "Marcus Bell", company: "Bell Logistics", email: "m@bell.io", stage: "Opportunity", value: 42000 },
  { id: "l3", orgId: "org-1", name: "Priya Patel", company: "Vertex Labs", email: "priya@vertex.dev", stage: "Lead", value: 9500 },
  { id: "l4", orgId: "org-2", name: "Diego Romero", company: "La Mesa", email: "diego@lamesa.com", stage: "Closed", value: 7800 },
  { id: "l5", orgId: "org-2", name: "Hana Kim", company: "Kettle & Co", email: "hana@kettle.co", stage: "Qualified", value: 12300 },
  { id: "l6", orgId: "org-3", name: "Ben Foster", company: "Foster AI", email: "ben@foster.ai", stage: "Opportunity", value: 56000 },
];

const seedMembers: Member[] = [
  { id: "m1", orgId: "org-1", name: "Acme Foods", plan: "Gold", status: "Active", renews: "2027-03-12" },
  { id: "m2", orgId: "org-1", name: "Bell Logistics", plan: "Silver", status: "Active", renews: "2026-11-30" },
  { id: "m3", orgId: "org-1", name: "Vertex Labs", plan: "Bronze", status: "Pending", renews: "2026-08-01" },
  { id: "m4", orgId: "org-2", name: "La Mesa", plan: "Gold", status: "Expired", renews: "2026-02-14" },
  { id: "m5", orgId: "org-2", name: "Kettle & Co", plan: "Silver", status: "Active", renews: "2027-01-20" },
  { id: "m6", orgId: "org-3", name: "Foster AI", plan: "Gold", status: "Active", renews: "2027-05-09" },
];

const id = () => Math.random().toString(36).slice(2, 10);

export const useApp = create<State>((set, get) => ({
  orgs: ORGS,
  currentOrgId: ORGS[0].id,
  products: PRODUCTS,
  orders: [],
  payments: [],
  leads: seedLeads,
  members: seedMembers,
  cart: [],
  setOrg: (id) => set({ currentOrgId: id, cart: [] }),
  addToCart: (productId) =>
    set((s) => {
      const existing = s.cart.find((c) => c.productId === productId);
      if (existing) {
        return { cart: s.cart.map((c) => (c.productId === productId ? { ...c, qty: c.qty + 1 } : c)) };
      }
      return { cart: [...s.cart, { productId, qty: 1 }] };
    }),
  removeFromCart: (productId) =>
    set((s) => ({
      cart: s.cart
        .map((c) => (c.productId === productId ? { ...c, qty: c.qty - 1 } : c))
        .filter((c) => c.qty > 0),
    })),
  clearCart: () => set({ cart: [] }),
  checkout: (customer) => {
    const s = get();
    if (s.cart.length === 0) return null;
    const total = s.cart.reduce((sum, ci) => {
      const p = s.products.find((p) => p.id === ci.productId);
      return sum + (p?.price ?? 0) * ci.qty;
    }, 0);
    const order: Order = {
      id: id(),
      orgId: s.currentOrgId,
      items: s.cart,
      total,
      status: "Paid",
      customer,
      createdAt: Date.now(),
    };
    const payment: Payment = {
      id: id(),
      orderId: order.id,
      orgId: s.currentOrgId,
      amount: total,
      merchant: +(total * 0.97).toFixed(2),
      association: +(total * 0.02).toFixed(2),
      platform: +(total * 0.01).toFixed(2),
      status: "Paid",
      createdAt: Date.now(),
    };
    set({
      orders: [order, ...s.orders],
      payments: [payment, ...s.payments],
      cart: [],
    });
    return order;
  },
  refund: (paymentId) =>
    set((s) => ({
      payments: s.payments.map((p) => (p.id === paymentId ? { ...p, status: "Refunded" } : p)),
    })),
  addLead: (lead) =>
    set((s) => ({
      leads: [{ ...lead, id: id(), orgId: s.currentOrgId }, ...s.leads],
    })),
  advanceLead: (lid) =>
    set((s) => ({
      leads: s.leads.map((l) => {
        if (l.id !== lid) return l;
        const order: Lead["stage"][] = ["Lead", "Qualified", "Opportunity", "Closed"];
        const next = order[Math.min(order.indexOf(l.stage) + 1, order.length - 1)];
        return { ...l, stage: next };
      }),
    })),
}));

export const useScoped = <T,>(sel: (s: State) => T) => useApp(sel);

export const useCurrentOrg = () => useApp((s) => s.orgs.find((o) => o.id === s.currentOrgId)!);
export const useOrgOrders = () =>
  useApp((s) => s.orders.filter((o) => o.orgId === s.currentOrgId));
export const useOrgPayments = () =>
  useApp((s) => s.payments.filter((p) => p.orgId === s.currentOrgId));
export const useOrgLeads = () =>
  useApp((s) => s.leads.filter((l) => l.orgId === s.currentOrgId));
export const useOrgMembers = () =>
  useApp((s) => s.members.filter((m) => m.orgId === s.currentOrgId));