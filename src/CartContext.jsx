import React, { createContext, useContext, useEffect, useMemo, useReducer, useState } from "react";
import { BOOKS, byId } from "./data/books.js";
import { cartReducer, cartTotals, sanitizeStored } from "./lib/cart.js";

const KEY = "pageturner:cart";
const Ctx = createContext(null);

function load() {
  try {
    return sanitizeStored(JSON.parse(localStorage.getItem(KEY) || "{}"), (id) => Boolean(byId(id)));
  } catch {
    return {};
  }
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, undefined, load);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* storage unavailable (private mode): cart still works for this session */
    }
  }, [items]);

  const value = useMemo(() => {
    const totals = cartTotals(items, byId);
    const lines = Object.entries(items).map(([id, qty]) => ({ book: byId(id), qty })).filter((l) => l.book);
    return { items, lines, totals, open, openCart: () => setOpen(true), closeCart: () => setOpen(false), dispatch, books: BOOKS };
  }, [items, open]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useCart = () => useContext(Ctx);
