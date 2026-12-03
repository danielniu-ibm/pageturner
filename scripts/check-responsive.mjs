// Checks the bookstore at phone / tablet / desktop widths and saves screenshots to screenshots/.
// Usage: npm run dev (in another terminal), then: node scripts/check-responsive.mjs
import { chromium } from "playwright";

const BASE = process.env.BASE_URL || "http://127.0.0.1:5174";
const SIZES = [
  { name: "mobile", width: 375, height: 812 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1280, height: 800 },
];
const PAGES = [
  { name: "home", path: "/" },
  { name: "catalog", path: "/books" },
  { name: "book", path: "/books/sherlock-holmes" },
];

const problems = [];
const browser = await chromium.launch();

for (const s of SIZES) {
  const ctx = await browser.newContext({ viewport: { width: s.width, height: s.height }, hasTouch: s.name !== "desktop" });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

  for (const p of PAGES) {
    await page.goto(BASE + p.path);
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (overflow > 0) problems.push(`${s.name} ${p.name}: horizontal overflow ${overflow}px`);
    if (s.name !== "desktop") {
      const small = await page.evaluate(() =>
        [...document.querySelectorAll("a[href], button, select, input")]
          .filter((el) => el.offsetParent !== null && !el.closest(".sr-only") && !el.classList.contains("sr-only"))
          .map((el) => ({ el, r: el.getBoundingClientRect() }))
          .filter(({ r }) => r.width > 0 && r.height > 0 && (r.height < 40 || r.width < 40))
          .filter(({ el }) => !(el.tagName === "A" && el.closest("p, li, nav, dd, div.flex-wrap") && el.textContent.trim().length > 0 && el.getBoundingClientRect().height >= 20 && el.closest("footer, nav[aria-label=Breadcrumb]")))
          .map(({ el, r }) => `${el.tagName.toLowerCase()} "${(el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 30)}" ${Math.round(r.width)}x${Math.round(r.height)}`),
      );
      for (const t of small) problems.push(`${s.name} ${p.name}: small touch target ${t}`);
    }
    await page.screenshot({ path: `screenshots/${s.name}-${p.name}.png`, fullPage: p.name !== "home" ? false : true });
  }

  // Flow: add a book, open the cart, change quantity, go to checkout, submit invalid then valid.
  await page.goto(BASE + "/books");
  if (s.name === "mobile") {
    await page.getByRole("button", { name: "Filters" }).click();
    await page.screenshot({ path: `screenshots/${s.name}-filters.png` });
    await page.getByRole("button", { name: "Hide filters" }).click();
  }
  await page.getByRole("button", { name: "Add The Time Machine to cart" }).click();
  await page.getByRole("dialog", { name: "Shopping cart" }).waitFor();
  await page.getByRole("button", { name: "Increase quantity of The Time Machine" }).click();
  await page.screenshot({ path: `screenshots/${s.name}-cart.png` });
  const cartText = await page.getByRole("dialog").innerText();
  if (!/Your cart \(2\)/.test(cartText) || !cartText.includes("$15.50")) problems.push(`${s.name}: cart totals wrong:\n${cartText}`);
  await page.getByRole("link", { name: "Checkout" }).click();
  await page.getByRole("button", { name: /Place order/ }).click();
  const errCount = await page.locator("[id$='-err']").count();
  if (errCount !== 5) problems.push(`${s.name}: expected 5 validation errors, got ${errCount}`);
  await page.screenshot({ path: `screenshots/${s.name}-checkout-errors.png` });
  await page.getByLabel("Full name").fill("Ada Lovelace");
  await page.getByLabel("Email").fill("ada@example.com");
  await page.getByLabel("Street address").fill("12 Analytical Street");
  await page.getByLabel("City").fill("London");
  await page.getByLabel("ZIP code").fill("12345");
  await page.getByRole("button", { name: /Place order/ }).click();
  await page.getByRole("status").waitFor();
  await page.screenshot({ path: `screenshots/${s.name}-confirmation.png` });
  const badge = await page.getByRole("button", { name: /Open cart/ }).getAttribute("aria-label");
  if (!/0 items/.test(badge)) problems.push(`${s.name}: cart not cleared after order (${badge})`);

  // Mobile menu and search.
  if (s.name === "mobile") {
    await page.goto(BASE + "/");
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.screenshot({ path: `screenshots/${s.name}-menu.png` });
    await page.locator("#m-search").fill("holmes");
    await page.locator("#m-search").press("Enter");
    await page.waitForURL(/q=holmes/);
    // The URL changes before the catalog renders; without this the home page's 5 featured cards get counted.
    await page.getByRole("heading", { name: "All books" }).waitFor();
    const n = await page.locator("article").count();
    if (n !== 2) problems.push(`mobile: search "holmes" expected 2 results, got ${n}`);
  }
  for (const e of errors) problems.push(`${s.name}: console error: ${e}`);
  await ctx.close();
}
await browser.close();

if (problems.length) {
  console.log(`${problems.length} problem(s):`);
  for (const p of problems) console.log(" -", p);
  process.exit(1);
}
console.log("All checks passed. Screenshots in screenshots/.");
