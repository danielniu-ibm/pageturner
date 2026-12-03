import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../CartContext.jsx";

const NAV = [
  { to: "/", label: "Home", end: true },
  { to: "/books", label: "All books" },
  { to: "/books?category=Mystery", label: "Mystery" },
  { to: "/books?category=Science%20Fiction", label: "Sci-Fi" },
];

export default function Header() {
  const { totals, openCart } = useCart();
  const [menu, setMenu] = useState(false);
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const loc = useLocation();

  useEffect(() => {
    setMenu(false);
  }, [loc.pathname, loc.search]);
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const submit = (e) => {
    e.preventDefault();
    const term = q.trim();
    navigate(term ? `/books?q=${encodeURIComponent(term)}` : "/books");
    setQ("");
  };

  const link = ({ isActive }) => `inline-flex min-h-11 items-center rounded px-3 py-2 text-sm font-medium ${isActive ? "text-brand" : "text-ink/80 hover:text-brand"}`;

  return (
    <header className="sticky top-0 z-30 border-b border-black/5 bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <button
          type="button"
          className="-ml-2 inline-flex size-11 items-center justify-center rounded-lg md:hidden"
          aria-label={menu ? "Close menu" : "Open menu"}
          aria-expanded={menu}
          aria-controls="mobile-nav"
          onClick={() => setMenu((m) => !m)}
        >
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {menu ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>

        <Link to="/" className="inline-flex min-h-11 items-center font-serif text-xl font-bold text-brand sm:text-2xl">Pageturner</Link>

        <nav className="ml-4 hidden items-center md:flex" aria-label="Main">
          {NAV.map((n) => <NavLink key={n.label} to={n.to} end={n.end} className={link}>{n.label}</NavLink>)}
        </nav>

        <form onSubmit={submit} role="search" className="ml-auto hidden flex-1 md:block md:max-w-xs lg:max-w-sm">
          <label htmlFor="site-search" className="sr-only">Search books</label>
          <input
            id="site-search" type="search" value={q} maxLength={80} onChange={(e) => setQ(e.target.value)}
            placeholder="Search title or author"
            className="h-11 w-full rounded-lg border border-black/10 bg-white px-3 text-sm"
          />
        </form>

        <button
          type="button" onClick={openCart}
          className="relative ml-auto inline-flex size-11 items-center justify-center rounded-lg hover:bg-black/5 md:ml-0"
          aria-label={`Open cart, ${totals.count} item${totals.count === 1 ? "" : "s"}`}
        >
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 4h2l2.4 11h10.2L20 7H6.2" /><circle cx="9" cy="19" r="1.4" /><circle cx="17" cy="19" r="1.4" />
          </svg>
          {totals.count > 0 && (
            <span className="absolute right-0.5 top-0.5 min-w-5 rounded-full bg-brand px-1 text-center text-xs font-semibold leading-5 text-white">{totals.count}</span>
          )}
        </button>
      </div>

      {menu && (
        <div id="mobile-nav" className="border-t border-black/5 bg-paper px-4 pb-4 md:hidden">
          <form onSubmit={submit} role="search" className="py-3">
            <label htmlFor="m-search" className="sr-only">Search books</label>
            <input id="m-search" type="search" value={q} maxLength={80} onChange={(e) => setQ(e.target.value)} placeholder="Search title or author" className="h-11 w-full rounded-lg border border-black/10 bg-white px-3 text-base" />
          </form>
          <nav className="flex flex-col" aria-label="Mobile">
            {NAV.map((n) => <NavLink key={n.label} to={n.to} end={n.end} className={({ isActive }) => `rounded px-2 py-3 text-base font-medium ${isActive ? "text-brand" : "text-ink"}`}>{n.label}</NavLink>)}
          </nav>
        </div>
      )}
    </header>
  );
}
