import React from "react";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="font-serif text-3xl font-bold">Page not found</h1>
      <p className="mt-2 text-ink/70">That page or book does not exist.</p>
      <Link to="/books" className="mt-6 inline-flex min-h-12 items-center rounded-lg bg-brand px-6 font-medium text-white hover:bg-brand-dark">Browse books</Link>
    </div>
  );
}
