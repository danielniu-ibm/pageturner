import React from "react";
import { Link } from "react-router-dom";
import { BOOKS, CATEGORIES } from "../data/books.js";
import BookCard from "../components/BookCard.jsx";
import Cover from "../components/Cover.jsx";

export default function Home() {
  const featured = BOOKS.filter((b) => b.featured);
  const hero = featured[0];
  return (
    <>
      <section className="bg-gradient-to-br from-[#f3e6d8] to-paper">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 md:grid-cols-2 md:py-16 lg:px-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-brand">Classics, delivered</p>
            <h1 className="mt-2 font-serif text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">Find your next favourite read</h1>
            <p className="mt-4 max-w-prose text-base text-ink/75 sm:text-lg">Sixteen timeless novels, from gothic horror to detective stories. Free shipping on orders over $35.</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link to="/books" className="inline-flex min-h-12 items-center justify-center rounded-lg bg-brand px-6 font-medium text-white hover:bg-brand-dark">Shop all books</Link>
              <Link to={`/books/${hero.id}`} className="inline-flex min-h-12 items-center justify-center rounded-lg border border-brand px-6 font-medium text-brand hover:bg-brand/5">Staff pick</Link>
            </div>
          </div>
          <div className="mx-auto flex w-full max-w-sm justify-center gap-4 md:max-w-none md:justify-end" aria-hidden="true">
            {featured.slice(0, 3).map((b, i) => (
              <div key={b.id} className={`w-1/3 max-w-40 ${i === 1 ? "mt-6" : i === 2 ? "mt-12" : ""}`}><Cover book={b} /></div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" aria-labelledby="cats">
        <h2 id="cats" className="font-serif text-2xl font-semibold">Browse by category</h2>
        <ul className="mt-4 flex gap-3 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible">
          {CATEGORIES.map((c) => (
            <li key={c} className="shrink-0">
              <Link to={`/books?category=${encodeURIComponent(c)}`} className="inline-flex min-h-11 items-center rounded-full border border-black/10 bg-white px-4 text-sm font-medium hover:border-brand hover:text-brand">{c}</Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-4 sm:px-6 lg:px-8" aria-labelledby="feat">
        <div className="flex items-end justify-between">
          <h2 id="feat" className="font-serif text-2xl font-semibold">Featured books</h2>
          <Link to="/books" className="inline-flex min-h-11 items-center text-sm font-medium text-brand hover:underline">View all</Link>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
          {featured.map((b) => <BookCard key={b.id} book={b} />)}
        </div>
      </section>
    </>
  );
}
