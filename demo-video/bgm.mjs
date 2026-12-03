// Synthesizes an original, quiet ambient bed (slow pads + sparse bell notes) to audio/bgm.wav.
// No samples or third-party music are used.
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import ffmpeg from "ffmpeg-static";

const here = path.dirname(fileURLToPath(import.meta.url));
const SECONDS = Number(process.argv[2] || 182);
const SR = 44100;
const N = Math.ceil(SECONDS * SR);
const L = new Float32Array(N);
const R = new Float32Array(N);
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

// Cmaj9 -> Am7 -> Fmaj7 -> Gsus2, 12 s each, overlapping so chords melt into each other.
const chords = [
  [48, 55, 59, 62, 64], // Cmaj9
  [45, 52, 55, 60, 64], // Am7
  [41, 48, 52, 57, 60], // Fmaj7
  [43, 50, 55, 57, 62], // Gsus2
];
const STEP = 12, ATTACK = 4.5, RELEASE = 6;
for (let c = 0; c * STEP < SECONDS; c++) {
  const start = c * STEP;
  const len = STEP + RELEASE;
  chords[c % chords.length].forEach((m, v) => {
    const f = hz(m);
    const gain = 0.05 / (1 + v * 0.25);
    const i0 = Math.floor(start * SR);
    const i1 = Math.min(N, Math.floor((start + len) * SR));
    for (let i = i0; i < i1; i++) {
      const t = (i - i0) / SR;
      const env =
        t < ATTACK ? 0.5 - 0.5 * Math.cos((Math.PI * t) / ATTACK)
        : t > STEP ? 0.5 + 0.5 * Math.cos((Math.PI * (t - STEP)) / RELEASE)
        : 1;
      const lfo = 0.85 + 0.15 * Math.sin(2 * Math.PI * (0.07 + v * 0.013) * t + v);
      const a = gain * env * lfo;
      const p = 2 * Math.PI * f * t;
      L[i] += a * (Math.sin(p * 0.9985) + 0.25 * Math.sin(2 * p) + 0.08 * Math.sin(3 * p));
      R[i] += a * (Math.sin(p * 1.0015) + 0.25 * Math.sin(2 * p * 1.001) + 0.08 * Math.sin(3 * p));
    }
  });
}

// Sparse bell notes from C major pentatonic, seeded so every build sounds the same.
let seed = 7;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const bells = [72, 74, 76, 79, 81, 84, 86];
for (let t0 = 5; t0 < SECONDS - 8; t0 += 3.5 + rnd() * 5) {
  const f = hz(bells[Math.floor(rnd() * bells.length)]);
  const pan = 0.25 + rnd() * 0.5;
  const amp = 0.035 + rnd() * 0.03;
  const i0 = Math.floor(t0 * SR);
  const i1 = Math.min(N, i0 + 6 * SR);
  for (let i = i0; i < i1; i++) {
    const t = (i - i0) / SR;
    const env = Math.min(1, t / 0.012) * Math.exp(-t / 1.6);
    const s = amp * env * (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(2 * Math.PI * 2.01 * f * t) * Math.exp(-t / 0.5));
    L[i] += s * (1 - pan);
    R[i] += s * pan;
  }
}

const pcm = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) {
  pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i])) * 32767), i * 4);
  pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i])) * 32767), i * 4 + 2);
}
const head = Buffer.alloc(44);
head.write("RIFF", 0); head.writeUInt32LE(36 + pcm.length, 4); head.write("WAVEfmt ", 8);
head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(2, 22);
head.writeUInt32LE(SR, 24); head.writeUInt32LE(SR * 4, 28); head.writeUInt16LE(4, 32); head.writeUInt16LE(16, 34);
head.write("data", 36); head.writeUInt32LE(pcm.length, 40);
mkdirSync(path.join(here, "audio"), { recursive: true });
const dry = path.join(here, "audio/bgm-dry.wav");
writeFileSync(dry, Buffer.concat([head, pcm]));

// Soften, add space, fade in and out, and set a quiet level.
execFileSync(ffmpeg, [
  "-y", "-v", "error", "-i", dry,
  "-af",
  `lowpass=f=4200,aecho=0.8:0.6:380|760|1140:0.32|0.2|0.12,afade=t=in:d=3,afade=t=out:st=${SECONDS - 6}:d=6,loudnorm=I=-26:TP=-6:LRA=7`,
  "-ar", "48000", path.join(here, "audio/bgm.wav"),
]);
console.log("wrote audio/bgm.wav");
