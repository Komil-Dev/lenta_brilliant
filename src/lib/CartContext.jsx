import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { productImage } from "@/lib/format";

const KEY = "lb-cart";
const MAX = 999;
const CartContext = createContext(null);

const load = () => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(v) ? v.filter((i) => i && i.key && i.product_id) : [];
  } catch { return []; }
};

export function CartProvider({ children }) {
  const [items, setItems] = useState(load);
  const [open, setOpen] = useState(false);
  const removedRef = useRef(null); // last removed line, for "Undo"

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* storage full/blocked */ } }, [items]);
  // keep several tabs in sync
  useEffect(() => {
    const on = (e) => { if (e.key === KEY) setItems(load()); };
    window.addEventListener("storage", on);
    return () => window.removeEventListener("storage", on);
  }, []);

  const add = useCallback((product, color, image, quantity = 1) => {
    const key = `${product.id}|${color || ""}`;
    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) return prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(MAX, i.quantity + quantity), unavailable: false } : i));
      return [...prev, {
        key, product_id: product.id, name: product.name, name_ru: product.name_ru, name_en: product.name_en,
        price: product.price, color: color || "", image, quantity: Math.min(MAX, quantity)
      }];
    });
  }, []);

  const setQuantity = useCallback((key, q) =>
    setItems((prev) => prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(MAX, Math.max(1, Math.floor(q) || 1)) } : i))), []);

  const remove = useCallback((key) => setItems((prev) => {
    const idx = prev.findIndex((i) => i.key === key);
    if (idx < 0) return prev;
    removedRef.current = { item: prev[idx], idx };
    return prev.filter((i) => i.key !== key);
  }), []);

  const undo = useCallback(() => {
    const r = removedRef.current;
    if (!r) return;
    removedRef.current = null;
    setItems((prev) => (prev.some((i) => i.key === r.item.key) ? prev : [...prev.slice(0, r.idx), r.item, ...prev.slice(r.idx)]));
  }, []);

  // Change the colour of a line; merges with an existing line of the same colour.
  const changeColor = useCallback((key, product, color) => setItems((prev) => {
    const cur = prev.find((i) => i.key === key);
    const nk = cur && `${cur.product_id}|${color}`;
    if (!cur || nk === key) return prev;
    const merged = prev.find((i) => i.key === nk);
    if (merged) return prev.filter((i) => i.key !== key).map((i) => (i.key === nk ? { ...i, quantity: Math.min(MAX, i.quantity + cur.quantity) } : i));
    return prev.map((i) => (i.key === key ? { ...i, key: nk, color, image: productImage(product, color) || i.image } : i));
  }), []);

  // Re-price lines from live catalogue data and flag products that are no longer on sale.
  const sync = useCallback((products) => setItems((prev) => {
    const byId = Object.fromEntries(products.map((p) => [p.id, p]));
    const next = prev.map((i) => {
      const p = byId[i.product_id];
      if (!p) return i.unavailable ? i : { ...i, unavailable: true };
      const upd = { ...i, unavailable: false, name: p.name, name_ru: p.name_ru, name_en: p.name_en, price: p.price, image: productImage(p, i.color) || i.image };
      return JSON.stringify(upd) === JSON.stringify(i) ? i : upd;
    });
    return next.some((n, k) => n !== prev[k]) ? next : prev;
  }), []);

  const clear = useCallback(() => { removedRef.current = null; setItems([]); }, []);

  const value = useMemo(() => {
    const live = items.filter((i) => !i.unavailable);
    return {
      items, add, setQuantity, remove, undo, changeColor, sync, clear, open, setOpen,
      count: items.reduce((s, i) => s + i.quantity, 0),
      subtotal: live.reduce((s, i) => s + i.price * i.quantity, 0),
      hasUnavailable: items.some((i) => i.unavailable)
    };
  }, [items, open, add, setQuantity, remove, undo, changeColor, sync, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
