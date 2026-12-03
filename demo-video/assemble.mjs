// Builds the final MP4s from the raw recording: no narration, a quiet music bed (audio/bgm.wav),
// and sparse burned-in captions at key moments (captions.mjs). Also writes matching .srt files.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import ffmpeg from "ffmpeg-static";
import { chromium } from "playwright";
import { captions } from "./captions.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const tl = JSON.parse(readFileSync(path.join(here, "raw/timeline.json"), "utf8"));
const W = 1920, H = 1080, FADE = 0.45;

// Model waits longer than KEEP are sped up to KEEP seconds. Maps raw time to final time.
const KEEP = 2.5;
const cuts = tl.waits.filter((w) => w.end - w.start > KEEP).sort((a, b) => a.start - b.start);
const map = (t) => {
  let out = t;
  for (const w of cuts) {
    if (t >= w.end) out -= w.end - w.start - KEEP;
    else if (t > w.start) out -= (t - w.start) * (1 - KEEP / (w.end - w.start));
  }
  return out;
};
const total = map(tl.end);
const cues = captions.map((c) => {
  if (!(c.mark in tl.marks)) throw new Error("no mark " + c.mark);
  const start = map(tl.marks[c.mark]) + c.dt;
  return { ...c, start, end: Math.min(start + c.for, total - 0.3) };
});

// Render each caption to a transparent PNG with a headless browser, so type and CJK look right.
const capDir = path.join(here, "raw/captions");
rmSync(capDir, { recursive: true, force: true });
mkdirSync(capDir, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const css = `
  html,body{margin:0;background:transparent}
  body{font-family:-apple-system,"SF Pro Text","PingFang SC","Helvetica Neue",sans-serif;color:#eef1ff}
  #c{display:inline-block;margin:20px}
  .note.left{max-width:400px}
  .note{max-width:900px;padding:15px 26px;border-radius:16px;font-size:28px;line-height:1.4;font-weight:500;text-align:center;
        background:rgba(10,14,30,.82);border:1px solid rgba(157,180,255,.35);box-shadow:0 8px 28px rgba(0,0,0,.55)}
  .title{padding:30px 56px;border-radius:22px;text-align:center;background:rgba(6,9,20,.78);
         border:1px solid rgba(157,180,255,.3);box-shadow:0 12px 44px rgba(0,0,0,.6)}
  .title h1{margin:0;font-size:84px;font-family:Georgia,serif;font-weight:650;letter-spacing:.04em}
  .title p{margin:14px 0 0;font-size:32px;color:#b9c4ee;font-weight:400}`;
for (const lang of ["en", "zh"]) {
  for (const [i, c] of cues.entries()) {
    const body = c.pos === "title"
      ? `<div id="c" class="title"><h1>${c[lang][0]}</h1><p>${c[lang][1]}</p></div>`
      : `<div id="c" class="note ${c.pos}">${c[lang]}</div>`;
    await page.setContent(`<style>${css}</style>${body}`);
    const box = await page.locator("#c").boundingBox();
    const pad = 20; // room for the shadow
    const clip = { x: box.x - pad, y: box.y - pad, width: box.width + pad * 2, height: box.height + pad * 2 };
    await page.screenshot({ path: path.join(capDir, `${lang}-${i}.png`), omitBackground: true, clip });
    c[lang + "Size"] = [Math.round(clip.width), Math.round(clip.height)];
  }
}
await browser.close();

// Plain .srt copies of the same captions.
const stamp = (t) => {
  const ms = Math.round(t * 1000);
  const p = (n, l = 2) => String(n).padStart(l, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};
const plain = (x) => (Array.isArray(x) ? x.join("\n") : x).replace(/<[^>]+>/g, "");
for (const [lang, file] of [["en", "demo.srt"], ["zh", "demo.zh.srt"]]) {
  writeFileSync(path.join(here, file), cues.map((c, i) => `${i + 1}\n${stamp(c.start)} --> ${stamp(c.end)}\n${plain(c[lang])}\n`).join("\n"));
}

// Base video chain: speed up long waits, if any.
let base = "[0:v]fps=30,format=yuv420p[b0]";
if (cuts.length) {
  const segs = [];
  let at = 0;
  const seg = (a, b, f) => segs.push(`[0:v]trim=${a}:${b},setpts=${f}*(PTS-STARTPTS)[p${segs.length}]`);
  for (const w of cuts) {
    seg(at, w.start, 1);
    seg(w.start, w.end, (KEEP / (w.end - w.start)).toFixed(4));
    at = w.end;
  }
  seg(at, tl.end, 1);
  base = `${segs.join(";")};${segs.map((_, i) => `[p${i}]`).join("")}concat=n=${segs.length}:v=1:a=0,fps=30,format=yuv420p[b0]`;
}

for (const [lang, out] of [["en", "pageturner-demo.en.mp4"], ["zh", "pageturner-demo.zh.mp4"]]) {
  const args = ["-y", "-v", "error", "-i", tl.video, "-i", path.join(here, "audio/bgm.wav")];
  const chain = [base];
  cues.forEach((c, i) => {
    args.push("-loop", "1", "-t", total.toFixed(2), "-i", path.join(capDir, `${lang}-${i}.png`));
    const [w, h] = c[lang + "Size"];
    const x = Math.round((c.pos === "left" ? 290 : W / 2) - w / 2);
    const y = c.pos === "title" ? Math.round(H * 0.42 - h / 2) : c.pos === "left" ? Math.round(H / 2 - h / 2) : H - 40 - h;
    chain.push(
      `[${i + 2}:v]format=rgba,fade=t=in:st=${c.start.toFixed(2)}:d=${FADE}:alpha=1,fade=t=out:st=${(c.end - FADE).toFixed(2)}:d=${FADE}:alpha=1[c${i}]`,
      `[b${i}][c${i}]overlay=${x}:${y}:enable='between(t,${c.start.toFixed(2)},${c.end.toFixed(2)})'[b${i + 1}]`,
    );
  });
  args.push(
    "-filter_complex", chain.join(";"),
    "-map", `[b${cues.length}]`, "-map", "1:a",
    "-t", total.toFixed(2),
    "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", path.join(here, out),
  );
  execFileSync(ffmpeg, args, { stdio: "inherit" });
  console.log("wrote", out);
}
console.log("length", total.toFixed(1), "s");
console.log(cues.map((c) => `${c.start.toFixed(1)}-${c.end.toFixed(1)} ${plain(c.en).split("\n")[0]}`).join("\n"));
