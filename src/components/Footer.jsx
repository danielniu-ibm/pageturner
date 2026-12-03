import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-black/5 bg-white">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8">
        <div>
          <p className="font-serif text-lg font-bold text-brand">Pageturner</p>
          <p className="mt-2 max-w-xs text-sm text-ink/70">A demo bookstore with public-domain classics. No real orders are placed.</p>
        </div>
        <nav aria-label="Footer" className="text-sm">
          <p className="font-semibold">Browse</p>
          <ul className="mt-2 space-y-1 text-ink/70">
            <li><Link to="/books" className="inline-block py-1 hover:text-brand">All books</Link></li>
            <li><Link to="/books?category=Classics" className="inline-block py-1 hover:text-brand">Classics</Link></li>
            <li><Link to="/books?category=Adventure" className="inline-block py-1 hover:text-brand">Adventure</Link></li>
          </ul>
        </nav>
        <p className="text-sm text-ink/60 sm:col-span-2 lg:col-span-1">Free shipping over $35. Built with React, Vite and Tailwind CSS.</p>
      </div>
    </footer>
  );
}
