import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const KEY = "lb-wishlist";
const Ctx = createContext(null);
const load = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };

export function WishlistProvider({ children }) {
  const [ids, setIds] = useState(load);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(ids)); } catch { /* ignore */ } }, [ids]);
  const toggle = useCallback((id) => setIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id])), []);
  const value = useMemo(() => ({ ids, toggle, has: (id) => ids.includes(id), count: ids.length }), [ids, toggle]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useWishlist = () => useContext(Ctx);
