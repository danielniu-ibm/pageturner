import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { BOOKS, byId } from "../data/books.js";
import { useCart } from "../CartContext.jsx";
import { MAX_QTY } from "../lib/cart.js";
import { money } from "../lib/catalog.js";
import BookCard from "../components/BookCard.jsx";
import Cover from "../components/Cover.jsx";
import Stars from "../components/Stars.jsx";
import NotFound from "./NotFound.jsx";

export default function BookPage() {
  const { id } = useParams();
  const book = byId(id);
  const { dispatch, openCart } = useCart();
  const [qty, setQty] = useState(1);
  if (!book) return <NotFound />;
  const related = BOOKS.filter((b) => b.category === book.category && b.id !== book.id).slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="text-sm text-ink/70">
        <Link to="/books" className="inline-block py-1 hover:text-brand">All books</Link> / <Link to={`/books?category=${encodeURIComponent(book.category)}`} className="inline-block py-1 hover:text-brand">{book.category}</Link>
      </nav>
      <div className="mt-6 grid gap-8 md:grid-cols-[minmax(0,16rem)_1fr] lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-12">
        <div className="mx-auto w-full max-w-64 md:max-w-none"><Cover book={book} /></div>
        <div>
          <h1 className="font-serif text-3xl font-bold leading-tight sm:text-4xl">{book.title}</h1>
          <p className="mt-1 text-lg text-ink/75">by {book.author}</p>
          <div className="mt-2"><Stars value={book.rating} /></div>
          <p className="mt-4 text-3xl font-semibold">{money(book.price)}</p>
          <p className="mt-4 max-w-prose text-ink/80">{book.description}</p>
          <dl className="mt-4 grid max-w-sm grid-cols-3 gap-2 text-sm">
            <div><dt className="text-ink/60">Published</dt><dd className="font-medium">{book.year}</dd></div>
            <div><dt className="text-ink/60">Pages</dt><dd className="font-medium">{book.pages}</dd></div>
            <div><dt className="text-ink/60">Category</dt><dd className="font-medium">{book.category}</dd></div>
          </dl>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="flex items-center gap-2 text-sm">
              Quantity
              <select value={qty} onChange={(e) => setQty(Number(e.target.value))} className="h-12 rounded-lg border border-black/10 bg-white px-3 text-base">
                {Array.from({ length: MAX_QTY }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <button type="button" onClick={() => { dispatch({ type: "add", id: book.id, qty }); openCart(); }} className="min-h-12 flex-1 rounded-lg bg-brand px-6 font-medium text-white hover:bg-brand-dark active:scale-[0.99] sm:flex-none">
              Add to cart
            </button>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-14" aria-labelledby="rel">
          <h2 id="rel" className="font-serif text-2xl font-semibold">More in {book.category}</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">{related.map((b) => <BookCard key={b.id} book={b} />)}</div>
        </section>
      )}
    </div>
  );
}
