import { describe, expect, it } from "vitest";
import { BOOKS, byId } from "../src/data/books.js";
import { queryBooks } from "../src/lib/catalog.js";
import { MAX_QTY, cartReducer, cartTotals, sanitizeStored } from "../src/lib/cart.js";
import { validateCheckout } from "../src/lib/checkout.js";

describe("catalog", () => {
  it("has unique ids and valid prices", () => {
    expect(new Set(BOOKS.map((b) => b.id)).size).toBe(BOOKS.length);
    expect(BOOKS.every((b) => b.price > 0 && b.rating >= 0 && b.rating <= 5)).toBe(true);
  });
  it("searches title, author and category, case-insensitively", () => {
    expect(queryBooks(BOOKS, { q: "HOLMES" }).map((b) => b.id)).toContain("sherlock-holmes");
    expect(queryBooks(BOOKS, { q: "wells" }).length).toBe(2);
    expect(queryBooks(BOOKS, { q: "zzzz" })).toEqual([]);
  });
  it("filters by category and sorts", () => {
    const mystery = queryBooks(BOOKS, { category: "Mystery", sort: "price-asc" });
    expect(mystery.every((b) => b.category === "Mystery")).toBe(true);
    expect(mystery.map((b) => b.price)).toEqual([...mystery.map((b) => b.price)].sort((a, b) => a - b));
  });
  it("falls back to featured order for an unknown sort and does not mutate the input", () => {
    const copy = [...BOOKS];
    queryBooks(BOOKS, { sort: "bogus" });
    expect(BOOKS).toEqual(copy);
    expect(queryBooks(BOOKS, { sort: "bogus" })[0].featured).toBe(true);
  });
});

describe("cart", () => {
  it("adds, sets, removes and clears", () => {
    let s = cartReducer({}, { type: "add", id: "a" });
    s = cartReducer(s, { type: "add", id: "a" });
    expect(s).toEqual({ a: 2 });
    expect(cartReducer(s, { type: "set", id: "a", qty: 0 })).toEqual({});
    expect(cartReducer(s, { type: "remove", id: "a" })).toEqual({});
    expect(cartReducer(s, { type: "clear" })).toEqual({});
  });
  it("clamps quantity and ignores garbage", () => {
    expect(cartReducer({}, { type: "set", id: "a", qty: 999 })).toEqual({ a: MAX_QTY });
    expect(cartReducer({}, { type: "set", id: "a", qty: "abc" })).toEqual({});
    expect(cartReducer({}, { type: "set", id: "a", qty: -3 })).toEqual({});
  });
  it("computes totals in cents, with shipping and free-shipping threshold", () => {
    const lookup = (id) => byId(id);
    const one = cartTotals({ "time-machine": 1 }, lookup); // 7.75
    expect(one.subtotal).toBe(7.75);
    expect(one.shipping).toBe(4.99);
    expect(one.tax).toBe(0.62);
    expect(one.total).toBe(13.36);
    const many = cartTotals({ "sherlock-holmes": 4 }, lookup); // 41.00 -> free shipping
    expect(many.shipping).toBe(0);
    expect(many.toFreeShipping).toBe(0);
    expect(cartTotals({}, lookup)).toMatchObject({ count: 0, total: 0, shipping: 0 });
  });
  it("ignores unknown ids and sanitizes stored data", () => {
    expect(cartTotals({ ghost: 3 }, () => undefined).count).toBe(0);
    const known = (id) => id === "a";
    expect(sanitizeStored({ a: 2, b: 1, c: "x" }, known)).toEqual({ a: 2 });
    expect(sanitizeStored("nope", known)).toEqual({});
    expect(sanitizeStored([1, 2], known)).toEqual({});
  });
});

describe("checkout validation", () => {
  const ok = { name: "Ada Lovelace", email: "ada@example.com", address: "12 Analytical St", city: "London", zip: "12345" };
  it("accepts a valid form", () => expect(validateCheckout(ok)).toEqual({}));
  it("reports each bad field", () => {
    const e = validateCheckout({ name: "A", email: "nope", address: "x", city: "", zip: "12" });
    expect(Object.keys(e).sort()).toEqual(["address", "city", "email", "name", "zip"]);
  });
  it("accepts ZIP+4 and rejects non-strings", () => {
    expect(validateCheckout({ ...ok, zip: "12345-6789" })).toEqual({});
    expect(Object.keys(validateCheckout({ name: 1, email: null })).length).toBeGreaterThan(0);
  });
});
