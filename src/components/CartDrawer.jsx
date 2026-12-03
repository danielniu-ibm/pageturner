import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../CartContext.jsx";
import { MAX_QTY, FREE_SHIPPING_FROM } from "../lib/cart.js";
import { money } from "../lib/catalog.js";

/** Bottom sheet on phones, side drawer from the sm breakpoint up. */
export default function CartDrawer() {
  const { open, closeCart, lines, totals, dispatch } = useCart();
  const panel = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && closeCart();
    window.addEventListener("keydown", onKey);
    panel.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, closeCart]);

  if (!open) return null;
  const progress = Math.min(100, (totals.subtotal / FREE_SHIPPING_FROM) * 100);

  return (
    <div className="fixed inset-0 z-40" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <button type="button" className="absolute inset-0 bg-black/40" aria-label="Close cart" onClick={closeCart} tabIndex={-1} />
      <div
        ref={panel} tabIndex={-1}
        className="absolute bottom-0 flex max-h-[88dvh] w-full flex-col rounded-t-2xl bg-white shadow-xl outline-none sm:inset-y-0 sm:right-0 sm:max-h-none sm:w-[26rem] sm:rounded-none"
      >
        <div className="flex items-center justify-between border-b border-black/5 px-4 py-3">
          <h2 className="font-serif text-xl font-semibold">Your cart ({totals.count})</h2>
          <button type="button" onClick={closeCart} className="inline-flex size-11 items-center justify-center rounded-lg hover:bg-black/5" aria-label="Close cart">
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <p className="text-ink/70">Your cart is empty.</p>
            <Link to="/books" onClick={closeCart} className="inline-flex min-h-11 items-center rounded-lg bg-brand px-4 font-medium text-white hover:bg-brand-dark">Browse books</Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-black/5 overflow-y-auto px-4">
              {lines.map(({ book, qty }) => (
                <li key={book.id} className="flex gap-3 py-3">
                  <div className="w-14 shrink-0 sm:w-16" style={{ background: `hsl(${book.hue} 45% 28%)` }} aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <Link to={`/books/${book.id}`} onClick={closeCart} className="line-clamp-2 font-serif font-semibold leading-snug hover:text-brand">{book.title}</Link>
                    <p className="text-sm text-ink/70">{money(book.price)}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <button type="button" className="size-11 rounded-lg border border-black/10 text-lg hover:bg-black/5" aria-label={`Decrease quantity of ${book.title}`} onClick={() => dispatch({ type: "set", id: book.id, qty: qty - 1 })}>−</button>
                      <span className="w-6 text-center" aria-live="polite">{qty}</span>
                      <button type="button" className="size-11 rounded-lg border border-black/10 text-lg hover:bg-black/5 disabled:opacity-40" disabled={qty >= MAX_QTY} aria-label={`Increase quantity of ${book.title}`} onClick={() => dispatch({ type: "set", id: book.id, qty: qty + 1 })}>+</button>
                      <button type="button" className="ml-auto min-h-11 px-2 text-sm text-ink/60 underline hover:text-brand" onClick={() => dispatch({ type: "remove", id: book.id })}>Remove</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-black/5 p-4">
              <div className="mb-3">
                <p className="text-sm text-ink/70">
                  {totals.toFreeShipping > 0 ? `Add ${money(totals.toFreeShipping)} more for free shipping` : "You get free shipping"}
                </p>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-black/10" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)} aria-label="Progress to free shipping">
                  <div className="h-full bg-brand transition-all" style={{ width: `${progress}%` }} />
                </div>
              </div>
              <dl className="space-y-1 text-sm">
                <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(totals.subtotal)}</dd></div>
                <div className="flex justify-between"><dt>Shipping</dt><dd>{totals.shipping === 0 ? "Free" : money(totals.shipping)}</dd></div>
                <div className="flex justify-between"><dt>Tax</dt><dd>{money(totals.tax)}</dd></div>
                <div className="flex justify-between border-t border-black/5 pt-2 text-base font-semibold"><dt>Total</dt><dd>{money(totals.total)}</dd></div>
              </dl>
              <Link to="/checkout" onClick={closeCart} className="mt-4 flex min-h-12 items-center justify-center rounded-lg bg-brand font-medium text-white hover:bg-brand-dark">Checkout</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
