"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export interface CartLine {
  variantId: string; slug: string; name: string; price: number; size: string; color: string; quantity: number; stock: number;
}
interface Ctx {
  lines: CartLine[]; count: number; subtotal: number; ready: boolean;
  add: (l: Omit<CartLine, "quantity">, qty?: number) => void;
  setQty: (variantId: string, qty: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
}
const CartCtx = createContext<Ctx | null>(null);
const KEY = "3riq-cart-v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try { setLines(JSON.parse(localStorage.getItem(KEY) ?? "[]")); } catch { /* ignore */ }
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem(KEY, JSON.stringify(lines)); }, [lines, ready]);

  const add = useCallback<Ctx["add"]>((l, qty = 1) => {
    setLines((prev) => {
      const i = prev.findIndex((p) => p.variantId === l.variantId);
      if (i === -1) return [...prev, { ...l, quantity: Math.min(qty, l.stock) }];
      const next = [...prev];
      next[i] = { ...next[i], stock: l.stock, quantity: Math.min(next[i].quantity + qty, l.stock, 20) };
      return next;
    });
  }, []);
  const setQty = useCallback((id: string, qty: number) => {
    setLines((p) => p.flatMap((l) => (l.variantId !== id ? [l] : qty <= 0 ? [] : [{ ...l, quantity: Math.min(qty, l.stock, 20) }])));
  }, []);
  const remove = useCallback((id: string) => setLines((p) => p.filter((l) => l.variantId !== id)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<Ctx>(() => ({
    lines, ready, add, setQty, remove, clear,
    count: lines.reduce((s, l) => s + l.quantity, 0),
    subtotal: lines.reduce((s, l) => s + l.quantity * l.price, 0),
  }), [lines, ready, add, setQty, remove, clear]);

  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
}
