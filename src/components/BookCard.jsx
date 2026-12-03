import React from "react";
import { Link } from "react-router-dom";
import { useCart } from "../CartContext.jsx";
import { money } from "../lib/catalog.js";
import Cover from "./Cover.jsx";
import Stars from "./Stars.jsx";

export default function BookCard({ book }) {
  const { dispatch, openCart } = useCart();
  return (
    <article className="group flex flex-col rounded-xl bg-white p-3 shadow-sm ring-1 ring-black/5 transition hover:shadow-md sm:p-4">
      <Link to={`/books/${book.id}`} className="block" aria-label={`${book.title}, view details`}>
        <Cover book={book} className="transition group-hover:-translate-y-0.5" />
      </Link>
      <div className="mt-3 flex flex-1 flex-col">
        <h3 className="font-serif text-base font-semibold leading-snug sm:text-lg">
          <Link to={`/books/${book.id}`} className="inline-flex min-h-11 items-center hover:text-brand">{book.title}</Link>
        </h3>
        <p className="text-sm text-ink/70">{book.author}</p>
        <div className="mt-1"><Stars value={book.rating} /></div>
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <span className="text-lg font-semibold">{money(book.price)}</span>
          <button
            type="button"
            onClick={() => { dispatch({ type: "add", id: book.id }); openCart(); }}
            className="min-h-11 rounded-lg bg-brand px-3 text-sm font-medium text-white hover:bg-brand-dark active:scale-95"
            aria-label={`Add ${book.title} to cart`}
          >
            Add
          </button>
        </div>
      </div>
    </article>
  );
}
