// Records the Pageturner demo. The app runs inside a "stage" page so the viewport can animate
// between desktop, tablet and phone widths in one continuous 1920x1080 take.
// Output: raw/<video>.webm + raw/timeline.json (scene starts, named marks, long waits).
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, rmSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import os from "node:os";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(here, "..");
const RAW = path.join(here, "raw");
const BASE = "http://127.0.0.1:5174";
const W = 1920, H = 1080;
const SLOT = { s1: 30, s2: 30, s3: 40, s4: 30, s5: 30, s6: 20 };
const WAIT_KEEP = 2.5;

rmSync(RAW, { recursive: true, force: true });
mkdirSync(path.join(RAW, "check/screenshots"), { recursive: true });

const STAGE = `<!doctype html><meta charset="utf-8"><title>stage</title><style>
  html,body{margin:0;height:100%;overflow:hidden;background:radial-gradient(1200px 700px at 50% 40%,#1b2030,#0a0c13);
    font-family:-apple-system,"SF Pro Text","Helvetica Neue",sans-serif}
  #dev{position:absolute;left:50%;top:50%;width:${W}px;height:${H}px;transform:translate(-50%,-50%) scale(1);overflow:hidden;
    background:#fff;border-radius:0;box-shadow:0 30px 90px rgba(0,0,0,.6),0 0 0 0 #2a3040;
    transition:width .9s cubic-bezier(.6,0,.2,1),height .9s cubic-bezier(.6,0,.2,1),border-radius .9s,transform .9s,box-shadow .9s}
  #dev.framed{box-shadow:0 30px 90px rgba(0,0,0,.6),0 0 0 10px #232838}
  #app{width:100%;height:100%;border:0;display:block}
  #label{position:absolute;right:120px;top:50%;transform:translateY(-50%);color:#dfe5ff;text-align:right;opacity:0;transition:opacity .5s}
  #label b{display:block;font-size:44px;font-weight:650;letter-spacing:.02em}
  #label span{display:block;margin-top:6px;font-size:24px;color:#9aa6d6}
  #term{position:absolute;inset:0;background:#0b0e14;color:#d6deeb;opacity:0;pointer-events:none;transition:opacity .5s;display:flex;flex-direction:column;padding:70px 110px;box-sizing:border-box}
  #term.on{opacity:1}
  #term pre{margin:0;font:27px/1.5 "SF Mono",Menlo,monospace;white-space:pre-wrap;flex:0 0 auto}
  #term .p{color:#7fdbca}#term .ok{color:#a5e075}
  #shots{display:flex;gap:28px;align-items:flex-end;margin-top:34px;opacity:0;transition:opacity .6s}
  #shots.on{opacity:1}
  #shots figure{margin:0;color:#9aa6d6;font-size:17px;text-align:center}
  #shots img{display:block;height:330px;border-radius:8px;box-shadow:0 10px 30px rgba(0,0,0,.6);margin-bottom:8px}
</style>
<div id="dev"><iframe id="app" name="app" src="/"></iframe></div>
<div id="label"><b></b><span></span></div>
<div id="term"><pre id="out"></pre><div id="shots"></div></div>
<script>
  const MODES={full:[${W},${H},0,1,false],desktop:[1280,800,14,1,true],tablet:[768,1024,22,1,true],mobile:[375,812,34,1.25,true]};
  window.setMode=(m,title,sub)=>{const [w,h,r,s,f]=MODES[m];const d=document.getElementById('dev');
    d.style.width=w+'px';d.style.height=h+'px';d.style.borderRadius=r+'px';d.style.transform='translate(-50%,-50%) scale('+s+')';
    d.classList.toggle('framed',f);const l=document.getElementById('label');
    if(title){l.querySelector('b').textContent=title;l.querySelector('span').textContent=sub||'';l.style.opacity=1}else l.style.opacity=0};
</script>`;

const browser = await chromium.launch({ headless: false, args: ["--window-position=0,0"] });
const context = await browser.newContext({
  viewport: { width: W, height: H },
  recordVideo: { dir: RAW, size: { width: W, height: H } },
});
await context.route("**/__stage", (r) => r.fulfill({ contentType: "text/html", body: STAGE }));
// A visible cursor inside the app frame, since the recording does not capture the system one.
await context.addInitScript(() => {
  if (window === window.top) return;
  const add = () => {
    const c = document.createElement("div");
    c.style.cssText =
      "position:fixed;left:0;top:0;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;" +
      "background:rgba(60,60,60,.25);border:2px solid rgba(30,30,30,.85);box-shadow:0 0 0 2px rgba(255,255,255,.8);" +
      "pointer-events:none;z-index:2147483647;transform:translate(-100px,-100px)";
    document.documentElement.appendChild(c);
    addEventListener("mousemove", (e) => (c.style.transform = `translate(${e.clientX}px,${e.clientY}px)`), true);
    addEventListener("mousedown", () => (c.style.background = "rgba(200,80,40,.75)"), true);
    addEventListener("mouseup", () => (c.style.background = "rgba(60,60,60,.25)"), true);
  };
  if (document.documentElement) add();
  else addEventListener("DOMContentLoaded", add);
});

const page = await context.newPage();
const t0 = Date.now();
const t = () => (Date.now() - t0) / 1000;
const timeline = { scenes: [], marks: {}, waits: [], notes: [] };
const sleep = (ms) => page.waitForTimeout(ms);
const mark = (name) => {
  timeline.marks[name] = t();
  console.log(`   [${t().toFixed(1)}s] ${name}`);
};
let cur = null;
function begin(id) {
  cur = { id, start: t() };
  timeline.scenes.push(cur);
  timeline.marks[id] = cur.start;
  console.log(`[${cur.start.toFixed(1)}s] scene ${id}`);
}
async function finish() {
  const cut = timeline.waits
    .filter((w) => w.start >= cur.start)
    .reduce((a, w) => a + Math.max(0, w.end - w.start - WAIT_KEEP), 0);
  const left = SLOT[cur.id] - (t() - cur.start - cut);
  if (left > 0) await sleep(left * 1000);
  else timeline.notes.push(`${cur.id} ran ${(-left).toFixed(1)}s over its slot`);
}

const app = page.frameLocator("#app");
const frame = () => page.frame({ name: "app" });
const mode = (m, title, sub) => page.evaluate(([m, title, sub]) => window.setMode(m, title, sub), [m, title, sub]);
const scrollTo = (top) => frame().evaluate((top) => window.scrollTo({ top, behavior: "smooth" }), top);
async function glide(x, y, steps = 28) {
  await page.mouse.move(x, y, { steps });
}
async function hover(locator, pause = 250) {
  const b = await locator.boundingBox();
  await glide(b.x + b.width / 2, b.y + b.height / 2);
  await sleep(pause);
}
async function click(locator) {
  await locator.evaluate((el) => el.scrollIntoView({ behavior: "smooth", block: "center" }));
  await sleep(450);
  await hover(locator);
  await locator.click();
}
async function typeInto(locator, text) {
  await click(locator);
  await page.keyboard.type(text, { delay: 32 });
}

// Scene 5 helpers: run a real command and stream its real output into the on-stage terminal.
const clean = (s) => s.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, "").replaceAll(os.homedir(), "~");
async function termType(cmd) {
  await page.evaluate(() => {
    const out = document.getElementById("out");
    out.insertAdjacentHTML("beforeend", '<span class="p">$ </span>');
  });
  for (const ch of cmd) {
    await page.evaluate((ch) => document.getElementById("out").append(ch), ch);
    await sleep(28);
  }
  await page.evaluate(() => document.getElementById("out").append("\n"));
}
function run(cmd, args, cwd) {
  return new Promise((resolve) => {
    const child = spawn(cmd, args, { cwd, env: { ...process.env, NO_COLOR: "1", FORCE_COLOR: "0", CI: "1" } });
    let all = "";
    const push = (d) => {
      const text = clean(String(d));
      all += text;
      page.evaluate((text) => {
        const out = document.getElementById("out");
        const span = document.createElement("span");
        if (/passed|✓/.test(text)) span.className = "ok";
        span.textContent = text;
        out.append(span);
      }, text).catch(() => {});
    };
    child.stdout.on("data", push);
    child.stderr.on("data", push);
    child.on("close", (code) => resolve({ code, all }));
  });
}

try {
  // Scene 1: introduction
  begin("s1");
  await page.goto(`${BASE}/__stage`);
  await app.getByRole("heading", { name: "Find your next favourite read" }).waitFor();
  await glide(900, 620, 10);
  await sleep(9000);
  mark("home-scroll");
  await scrollTo(430);
  await sleep(2500);
  const cards = app.locator("article");
  mark("covers");
  for (const i of [0, 1, 2, 3, 4]) {
    await hover(cards.nth(i).getByRole("img"), 900);
  }
  await sleep(3500);
  await scrollTo(0);
  await finish();

  // Scene 2: responsive layouts
  begin("s2");
  await mode("desktop", "Desktop", "1280 px");
  mark("desktop");
  await sleep(4500);
  await mode("tablet", "Tablet", "768 px");
  mark("tablet");
  await sleep(3000);
  await scrollTo(380);
  await sleep(3000);
  await scrollTo(0);
  await sleep(800);
  await mode("mobile", "Phone", "375 px");
  mark("mobile");
  await sleep(3500);
  await scrollTo(520);
  await sleep(2600);
  await scrollTo(0);
  await sleep(900);
  // Outline every interactive element to show the touch-target size.
  mark("targets");
  await click(app.getByRole("button", { name: "Open menu" }));
  await sleep(600);
  await frame().addStyleTag({
    content: "a[href],button,input,select{outline:2px dashed #d9480f!important;outline-offset:1px!important}",
  }).then((h) => h.evaluate((el) => el.setAttribute("data-demo", "1")));
  await sleep(5200);
  await frame().evaluate(() => document.querySelector("style[data-demo]")?.remove());
  await finish();

  // Scene 3: catalog filters, search, cart
  begin("s3");
  await click(app.getByRole("navigation", { name: "Mobile" }).getByRole("link", { name: "All books" }));
  await sleep(1300);
  mark("filters");
  await click(app.getByRole("button", { name: "Filters", exact: true }));
  await sleep(900);
  await click(app.locator("#filters").getByRole("button", { name: "Mystery" }));
  await sleep(1300);
  const sort = app.locator("select:visible");
  await hover(sort);
  await sort.selectOption("price-asc");
  await sleep(700);
  await click(app.getByRole("button", { name: "Hide filters" }));
  await sleep(600);
  await scrollTo(170);
  await sleep(3200);
  await mode("full");
  await sleep(1500);
  mark("search");
  await typeInto(app.locator("#site-search"), "holmes");
  await sleep(500);
  await page.keyboard.press("Enter");
  await app.locator("article").nth(1).waitFor();
  await glide(900, 560);
  await sleep(4000);
  await click(app.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "All books" }));
  await sleep(1000);
  await click(app.getByRole("button", { name: "Add The Time Machine to cart" }));
  await app.getByRole("dialog", { name: "Shopping cart" }).waitFor();
  mark("cart");
  await sleep(1800);
  const plus = app.getByRole("button", { name: "Increase quantity of The Time Machine" });
  await hover(plus);
  for (let i = 0; i < 4; i++) {
    await plus.click();
    await sleep(750);
  }
  mark("free-shipping");
  await hover(app.getByRole("progressbar"), 400);
  await finish();

  // Scene 4: checkout and validation
  begin("s4");
  await click(app.getByRole("link", { name: "Checkout" }));
  await app.getByRole("heading", { name: "Checkout" }).waitFor();
  await sleep(2200);
  await click(app.getByRole("button", { name: /Place order/ }));
  mark("errors");
  timeline.notes.push(`validation errors shown: ${await app.locator("[id$='-err']").count()}`);
  await frame().evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
  await sleep(6500);
  mark("fill");
  await typeInto(app.getByLabel("Full name"), "Ada Lovelace");
  await typeInto(app.getByLabel("Email"), "ada@example.com");
  await typeInto(app.getByLabel("Street address"), "12 Analytical Street");
  await typeInto(app.getByLabel("City"), "London");
  await typeInto(app.getByLabel("ZIP code"), "12345");
  await sleep(1200);
  await click(app.getByRole("button", { name: /Place order/ }));
  await app.getByRole("status").waitFor();
  mark("confirmed");
  timeline.notes.push(`cart button after order: ${await app.getByRole("button", { name: /Open cart/ }).getAttribute("aria-label")}`);
  await sleep(2500);
  await hover(app.getByRole("button", { name: /Open cart/ }), 600);
  await finish();

  // Scene 5: tests, run for real
  begin("s5");
  await page.evaluate(() => document.getElementById("term").classList.add("on"));
  await sleep(900);
  await termType("npm test");
  mark("unit-tests");
  const unit = await run("npm", ["test"], ROOT);
  timeline.notes.push(`npm test exit ${unit.code}: ${unit.all.replace(/\s+/g, " ").slice(-260)}`);
  await sleep(2600);
  await page.evaluate(() => (document.getElementById("out").textContent = ""));
  await termType("node scripts/check-responsive.mjs");
  mark("e2e");
  const w = { start: t() + 1.5 };
  const e2e = await run("node", [path.join(ROOT, "scripts/check-responsive.mjs")], path.join(RAW, "check"));
  w.end = t();
  if (w.end > w.start) timeline.waits.push(w);
  timeline.notes.push(`check-responsive exit ${e2e.code}: ${e2e.all.replace(/\s+/g, " ").slice(-260)}`);
  mark("e2e-done");
  const shots = ["mobile-cart", "tablet-catalog", "desktop-confirmation"]
    .map((n) => {
      try {
        return [n, readFileSync(path.join(RAW, "check/screenshots", `${n}.png`)).toString("base64")];
      } catch {
        return null;
      }
    })
    .filter(Boolean);
  await page.evaluate((shots) => {
    const box = document.getElementById("shots");
    for (const [n, b64] of shots) {
      box.insertAdjacentHTML("beforeend", `<figure><img src="data:image/png;base64,${b64}"><figcaption>${n}.png</figcaption></figure>`);
    }
    box.classList.add("on");
  }, shots);
  await finish();

  // Scene 6: close
  begin("s6");
  await frame().goto(`${BASE}/`);
  await page.evaluate(() => document.getElementById("term").classList.remove("on"));
  await glide(900, 640, 10);
  await sleep(4000);
  await scrollTo(430);
  await finish();
  await sleep(1500);
  timeline.end = t();
} catch (err) {
  timeline.error = String(err);
  console.error(err);
  process.exitCode = 1;
} finally {
  const video = page.video();
  await context.close();
  timeline.video = await video.path();
  await browser.close();
  writeFileSync(path.join(RAW, "timeline.json"), JSON.stringify(timeline, null, 2));
  console.log("video:", timeline.video);
  console.log(timeline.notes.join("\n"));
}
