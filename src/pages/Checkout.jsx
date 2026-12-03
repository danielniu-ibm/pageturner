import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../CartContext.jsx";
import { validateCheckout } from "../lib/checkout.js";
import { money } from "../lib/catalog.js";

const FIELDS = [
  { name: "name", label: "Full name", autoComplete: "name", span: "sm:col-span-2" },
  { name: "email", label: "Email", type: "email", autoComplete: "email", span: "sm:col-span-2" },
  { name: "address", label: "Street address", autoComplete: "street-address", span: "sm:col-span-2" },
  { name: "city", label: "City", autoComplete: "address-level2" },
  { name: "zip", label: "ZIP code", autoComplete: "postal-code", inputMode: "numeric" },
];

export default function Checkout() {
  const { lines, totals, dispatch } = useCart();
  const [form, setForm] = useState({ name: "", email: "", address: "", city: "", zip: "" });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(null);

  if (done) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center" role="status">
        <h1 className="font-serif text-3xl font-bold">Thank you, {done.name.split(" ")[0]}!</h1>
        <p className="mt-2 text-ink/75">Order {done.ref} for {money(done.total)} is confirmed. This is a demo, so no payment was taken.</p>
        <Link to="/books" className="mt-6 inline-flex min-h-12 items-center rounded-lg bg-brand px-6 font-medium text-white hover:bg-brand-dark">Keep shopping</Link>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-serif text-3xl font-bold">Your cart is empty</h1>
        <Link to="/books" className="mt-6 inline-flex min-h-12 items-center rounded-lg bg-brand px-6 font-medium text-white hover:bg-brand-dark">Browse books</Link>
      </div>
    );
  }

  const submit = (e) => {
    e.preventDefault();
    const found = validateCheckout(form);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(Object.keys(found)[0])?.focus();
      return;
    }
    setDone({ name: form.name.trim(), total: totals.total, ref: `PT-${Date.now().toString(36).toUpperCase()}` });
    dispatch({ type: "clear" });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="font-serif text-3xl font-bold">Checkout</h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_22rem]">
        <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2" aria-label="Shipping details">
          {FIELDS.map((f) => (
            <div key={f.name} className={f.span}>
              <label htmlFor={f.name} className="block text-sm font-medium">{f.label}</label>
              <input
                id={f.name} name={f.name} type={f.type || "text"} autoComplete={f.autoComplete} inputMode={f.inputMode} maxLength={80}
                value={form[f.name]} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                aria-invalid={Boolean(errors[f.name])} aria-describedby={errors[f.name] ? `${f.name}-err` : undefined}
                className={`mt-1 h-12 w-full rounded-lg border bg-white px-3 text-base ${errors[f.name] ? "border-red-600" : "border-black/10"}`}
              />
              {errors[f.name] && <p id={`${f.name}-err`} className="mt-1 text-sm text-red-700">{errors[f.name]}</p>}
            </div>
          ))}
          <button type="submit" className="min-h-12 rounded-lg bg-brand px-6 font-medium text-white hover:bg-brand-dark sm:col-span-2">Place order ({money(totals.total)})</button>
        </form>

        <aside className="h-fit rounded-xl bg-white p-4 ring-1 ring-black/5" aria-label="Order summary">
          <h2 className="font-serif text-xl font-semibold">Order summary</h2>
          <ul className="mt-3 divide-y divide-black/5 text-sm">
            {lines.map(({ book, qty }) => (
              <li key={book.id} className="flex justify-between gap-3 py-2"><span className="min-w-0">{book.title} × {qty}</span><span>{money(book.price * qty)}</span></li>
            ))}
          </ul>
          <dl className="mt-3 space-y-1 border-t border-black/5 pt-3 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(totals.subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Shipping</dt><dd>{totals.shipping === 0 ? "Free" : money(totals.shipping)}</dd></div>
            <div className="flex justify-between"><dt>Tax</dt><dd>{money(totals.tax)}</dd></div>
            <div className="flex justify-between pt-1 text-base font-semibold"><dt>Total</dt><dd>{money(totals.total)}</dd></div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
