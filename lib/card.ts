// The imagery card, drawn in the browser on a real canvas.
//
// The picture is not a photograph from a library: it is rain falling on a
// window, drawn from the three parameters the reading extracted from the
// visitor's own sentence (tone, drift, density), so two different sentences
// never produce the same card. Everything the card says is text the reading
// produced; the export is the same drawing at 720x1280.

import type { Density, Drift, Reading, Tone } from "./reading";

export const CARD_W = 720;
export const CARD_H = 1280;

type Palette = { bg: string; ink: string; dim: string; rain: string; hill: string; moon: string };

const TONES: Record<Tone, Palette> = {
  night: { bg: "#0a1518", ink: "#f2ede4", dim: "#9fb3b2", rain: "#8fb6bc", hill: "#0f2429", moon: "#d9d2c4" },
  dusk: { bg: "#141a21", ink: "#f3ebdf", dim: "#b6a893", rain: "#c9a06f", hill: "#1d2530", moon: "#e4c79a" },
  rain: { bg: "#0b2026", ink: "#eaf2f0", dim: "#9dc0c1", rain: "#a9d2d4", hill: "#123039", moon: "#cfe3e0" },
  grey: { bg: "#151a1b", ink: "#eeeee9", dim: "#a7afac", rain: "#b7c1bd", hill: "#1e2628", moon: "#d2d6d2" },
};

export type CardLabels = {
  groups: Record<string, string>;
  site: string;
};

/** A small deterministic generator, seeded by the reading's own words. */
function rng(seed: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return ((h >>> 0) % 100000) / 100000;
  };
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const ch of text) {
    if (ch === "\n") {
      lines.push(line);
      line = "";
      continue;
    }
    const next = line + ch;
    if (ctx.measureText(next).width > maxWidth && line) {
      if (ch === " ") {
        lines.push(line);
        line = "";
        continue;
      }
      lines.push(line);
      line = ch;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function rainScene(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  x: number,
  y: number,
  w: number,
  h: number,
  drift: Drift,
  density: Density,
  seed: string,
): void {
  const rand = rng(seed);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  // The far side of the glass: a low skyline and one soft light.
  ctx.fillStyle = p.hill;
  ctx.fillRect(x, y, w, h);
  const blocks = density === "dense" ? 9 : 5;
  for (let i = 0; i < blocks; i += 1) {
    const bw = w / blocks - 6;
    const bh = h * (0.35 + rand() * 0.35);
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.fillRect(x + i * (w / blocks) + 3, y + h - bh, bw, bh);
    if (rand() > 0.55) {
      ctx.fillStyle = p.moon;
      ctx.globalAlpha = 0.22;
      ctx.fillRect(x + i * (w / blocks) + 10, y + h - bh + 18 + rand() * 30, 10, 14);
      ctx.globalAlpha = 1;
    }
  }
  ctx.beginPath();
  ctx.arc(x + w * 0.74, y + h * 0.26, h * 0.1, 0, Math.PI * 2);
  ctx.fillStyle = p.moon;
  ctx.globalAlpha = 0.5;
  ctx.fill();

  // The rain itself: the slant is the reading's drift.
  const slant = drift === "rising" ? -0.28 : drift === "falling" ? 0.34 : 0.04;
  const drops = density === "dense" ? 190 : 90;
  ctx.globalAlpha = 1;
  ctx.lineWidth = 2;
  ctx.strokeStyle = p.rain;
  for (let i = 0; i < drops; i += 1) {
    const dx = x + rand() * w;
    const dy = y + rand() * h;
    const len = 26 + rand() * (density === "dense" ? 120 : 70);
    ctx.globalAlpha = 0.12 + rand() * 0.5;
    ctx.beginPath();
    ctx.moveTo(dx, dy);
    ctx.lineTo(dx + slant * len, dy + len);
    ctx.stroke();
  }
  // Beads on the glass.
  ctx.globalAlpha = 1;
  for (let i = 0; i < (density === "dense" ? 26 : 12); i += 1) {
    const cx = x + rand() * w;
    const cy = y + rand() * h;
    const rr = 2 + rand() * 4;
    ctx.beginPath();
    ctx.arc(cx, cy, rr, 0, Math.PI * 2);
    ctx.fillStyle = p.ink;
    ctx.globalAlpha = 0.18 + rand() * 0.2;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

/** Paint the reading into its card. Safe to call again after fonts load. */
export function drawCard(canvas: HTMLCanvasElement, reading: Reading, labels: CardLabels): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const p = TONES[reading.tone] ?? TONES.night;
  const pad = 64;

  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // The window, framed by the card's own edge.
  const winY = 300;
  const winH = 520;
  rainScene(ctx, p, pad - 16, winY, CARD_W - (pad - 16) * 2, winH, reading.drift, reading.density, reading.tag + reading.rewrite);

  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = p.dim;
  ctx.font = "600 24px 'Noto Sans SC', system-ui, sans-serif";
  ctx.fillText(labels.groups.name ?? "", pad, 96);

  // The emotion name is the card's title.
  ctx.fillStyle = p.ink;
  ctx.font = "700 96px 'Noto Serif SC', 'Songti SC', serif";
  ctx.fillText(reading.emotion, pad - 4, 220);

  // The rewrite, in the visitor's own language.
  ctx.fillStyle = p.ink;
  ctx.font = "500 34px 'Noto Serif SC', 'Songti SC', serif";
  const lines = wrap(ctx, reading.rewrite, CARD_W - pad * 2);
  let y = winY + winH + 74;
  for (const line of lines.slice(0, 5)) {
    ctx.fillText(line, pad, y);
    y += 50;
  }

  // The three situations, named and credited.
  y += 26;
  ctx.strokeStyle = p.dim;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pad, y - 34);
  ctx.lineTo(CARD_W - pad, y - 34);
  ctx.stroke();
  ctx.globalAlpha = 1;
  for (const m of reading.matches.slice(0, 3)) {
    ctx.fillStyle = p.dim;
    ctx.font = "500 22px 'Noto Sans SC', system-ui, sans-serif";
    ctx.fillText(labels.groups[m.kind] ?? "", pad, y);
    ctx.fillStyle = p.ink;
    ctx.font = "600 30px 'Noto Serif SC', 'Songti SC', serif";
    ctx.fillText(m.name, pad + 130, y + 1);
    y += 46;
  }

  // The site's own drop, bottom right.
  ctx.fillStyle = p.rain;
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.moveTo(CARD_W - pad - 10, CARD_H - 74);
  ctx.quadraticCurveTo(CARD_W - pad - 26, CARD_H - 46, CARD_W - pad - 10, CARD_H - 34);
  ctx.quadraticCurveTo(CARD_W - pad + 6, CARD_H - 46, CARD_W - pad - 10, CARD_H - 74);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = p.dim;
  ctx.font = "500 22px 'Noto Sans SC', system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(labels.site, CARD_W - pad - 32, CARD_H - 38);
  ctx.textAlign = "left";
}
