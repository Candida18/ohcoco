import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { PRODUCTS, getProduct } from "@/lib/catalog";
import { addToCart, cartCount, cartSubtotal, setLineQty, type CartLine } from "@/lib/cart";

export type OrderDetails = {
  name: string;
  phone: string;
  address: string;
  note?: string | undefined;
  payment: "cod" | "upi";
};

export type Order = {
  id: string;
  createdAt: string;
  lines: { id: string; name: string; qty: number; price: number }[];
  total: number;
  details: OrderDetails;
};

type Persisted = {
  cart: CartLine[];
  prices: Record<string, number>;
  available: Record<string, boolean>;
  orders: Order[];
  onboarded: boolean;
};

const STORAGE_KEY = "ohcoco-app-v1";

const defaults: Persisted = {
  cart: [],
  prices: {},
  available: {},
  orders: [],
  onboarded: false,
};

type StoreValue = Persisted & {
  ready: boolean;
  priceOf: (id: string) => number;
  isAvailable: (id: string) => boolean;
  count: number;
  subtotal: number;
  add: (id: string, qty?: number) => boolean;
  setQty: (id: string, qty: number) => void;
  setPrice: (id: string, price: number) => void;
  setAvailable: (id: string, value: boolean) => void;
  resetMenu: () => void;
  placeOrder: (details: OrderDetails) => Order | null;
  completeOnboarding: () => void;
};

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Persisted>(defaults);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setState({ ...defaults, ...(JSON.parse(raw) as Partial<Persisted>) });
    } catch {
      // ignore corrupt storage
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, ready]);

  const priceOf = useCallback(
    (id: string) => state.prices[id] ?? getProduct(id)?.defaultPrice ?? 0,
    [state.prices],
  );
  const isAvailable = useCallback((id: string) => state.available[id] ?? true, [state.available]);

  const value = useMemo<StoreValue>(
    () => ({
      ...state,
      ready,
      priceOf,
      isAvailable,
      count: cartCount(state.cart),
      subtotal: cartSubtotal(state.cart, priceOf),
      add: (id, qty = 1) => {
        if (!isAvailable(id)) return false;
        setState((s) => ({ ...s, cart: addToCart(s.cart, id, qty, true) }));
        return true;
      },
      setQty: (id, qty) => setState((s) => ({ ...s, cart: setLineQty(s.cart, id, qty) })),
      setPrice: (id, price) => setState((s) => ({ ...s, prices: { ...s.prices, [id]: price } })),
      setAvailable: (id, v) => setState((s) => ({ ...s, available: { ...s.available, [id]: v } })),
      resetMenu: () => setState((s) => ({ ...s, prices: {}, available: {} })),
      completeOnboarding: () => setState((s) => ({ ...s, onboarded: true })),
      placeOrder: (details) => {
        const lines = state.cart
          .filter((l) => isAvailable(l.id) && getProduct(l.id))
          .map((l) => ({ id: l.id, name: getProduct(l.id)!.name, qty: l.qty, price: priceOf(l.id) }));
        if (lines.length === 0) return null;
        const order: Order = {
          id: `OC${Date.now().toString().slice(-6)}`,
          createdAt: new Date().toISOString(),
          lines,
          total: lines.reduce((s, l) => s + l.price * l.qty, 0),
          details,
        };
        setState((s) => ({ ...s, cart: [], orders: [order, ...s.orders] }));
        return order;
      },
    }),
    [state, ready, priceOf, isAvailable],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

export { PRODUCTS };
