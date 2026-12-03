export const SORTS = {
  featured: { label: "Featured", cmp: (a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating },
  "price-asc": { label: "Price: low to high", cmp: (a, b) => a.price - b.price },
  "price-desc": { label: "Price: high to low", cmp: (a, b) => b.price - a.price },
  rating: { label: "Top rated", cmp: (a, b) => b.rating - a.rating },
  title: { label: "Title A–Z", cmp: (a, b) => a.title.localeCompare(b.title) },
};

/** Filter by free-text query and category, then sort. Unknown sort keys fall back to "featured". */
export function queryBooks(books, { q = "", category = "", sort = "featured" } = {}) {
  const needle = q.trim().toLowerCase();
  const cmp = (SORTS[sort] || SORTS.featured).cmp;
  return books
    .filter((b) => !category || b.category === category)
    .filter((b) => !needle || `${b.title} ${b.author} ${b.category} ${b.description}`.toLowerCase().includes(needle))
    .sort(cmp);
}

export const money = (n) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
