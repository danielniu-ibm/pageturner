import React, { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { BOOKS, CATEGORIES } from "../data/books.js";
import { SORTS, queryBooks } from "../lib/catalog.js";
import BookCard from "../components/BookCard.jsx";

export default function Catalog() {
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const q = (params.get("q") || "").slice(0, 80);
  const category = CATEGORIES.includes(params.get("category")) ? params.get("category") : "";
  const sort = SORTS[params.get("sort")] ? params.get("sort") : "featured";
  const results = useMemo(() => queryBooks(BOOKS, { q, category, sort }), [q, category, sort]);

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const filters = (
    <div className="space-y-5">
      <div>
        <label htmlFor="q" className="block text-sm font-medium">Search</label>
        <input id="q" type="search" value={q} maxLength={80} onChange={(e) => update("q", e.target.value)} placeholder="Title or author" className="mt-1 h-11 w-full rounded-lg border border-black/10 bg-white px-3 text-base" />
      </div>
      <fieldset>
        <legend className="text-sm font-medium">Category</legend>
        <div className="mt-2 flex flex-wrap gap-2 lg:flex-col lg:gap-1">
          {["", ...CATEGORIES].map((c) => (
            <button
              key={c || "all"} type="button" aria-pressed={category === c} onClick={() => update("category", c)}
              className={`min-h-11 rounded-full border px-4 text-sm lg:rounded-lg lg:text-left ${category === c ? "border-brand bg-brand text-white" : "border-black/10 bg-white hover:border-brand"}`}
            >
              {c || "All categories"}
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="font-serif text-3xl font-bold">{category || "All books"}</h1>

      <div className="mt-4 flex items-center justify-between gap-3 lg:hidden">
        <button type="button" className="min-h-11 rounded-lg border border-black/10 bg-white px-4 text-sm font-medium" aria-expanded={filtersOpen} aria-controls="filters" onClick={() => setFiltersOpen((o) => !o)}>
          {filtersOpen ? "Hide filters" : "Filters"}
        </button>
        <SortSelect sort={sort} onChange={(v) => update("sort", v === "featured" ? "" : v)} />
      </div>
      {filtersOpen && <div id="filters" className="mt-3 rounded-xl bg-white p-4 ring-1 ring-black/5 lg:hidden">{filters}</div>}

      <div className="mt-6 lg:grid lg:grid-cols-[14rem_1fr] lg:gap-8">
        <aside className="hidden lg:block" aria-label="Filters">{filters}</aside>
        <section aria-live="polite">
          <div className="mb-4 hidden items-center justify-between lg:flex">
            <p className="text-sm text-ink/70">{results.length} book{results.length === 1 ? "" : "s"}</p>
            <SortSelect sort={sort} onChange={(v) => update("sort", v === "featured" ? "" : v)} />
          </div>
          <p className="mb-3 text-sm text-ink/70 lg:hidden">{results.length} book{results.length === 1 ? "" : "s"}</p>
          {results.length === 0 ? (
            <div className="rounded-xl bg-white p-8 text-center ring-1 ring-black/5">
              <p className="font-medium">No books match your search.</p>
              <Link to="/books" className="mt-3 inline-flex min-h-11 items-center text-brand underline">Clear filters</Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
              {results.map((b) => <BookCard key={b.id} book={b} />)}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function SortSelect({ sort, onChange }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="sr-only sm:not-sr-only">Sort</span>
      <select value={sort} onChange={(e) => onChange(e.target.value)} className="h-11 rounded-lg border border-black/10 bg-white px-2 text-sm">
        {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
      </select>
    </label>
  );
}
