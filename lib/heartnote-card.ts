// Draws one note's picture: a rain-streaked window at night, 1080 × 1350.
// Flat fills only (no gradients), the visitor's own opening words on the glass,
// and the heaviest lines in the site's warm accent. Runs in the browser.

import type { Palette } from "./heartnote";

export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1350;

function pseudo(seed: number): () => number {
  let state = Math.floor(seed * 2147483647) % 2147483647;
  if (state <= 0) state += 2147483646;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

export type CardInput = {
  /** The visitor's own opening words, at most a couple of lines of them. */
  words: string;
  /** The feeling word drawn at the top of the card. */
  feeling: string;
  palette: Palette;
  seed: number;
  /** 0..1, from the feeling: heavier feelings draw denser rain. */
  intensity: number;
};

export function cardText(input: string): string {
  const flat = input
    .replace(/[　，。！？；、,.!?;:"“”‘’()（）—…·]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (flat.includes(" ")) {
    const cut = flat.slice(0, 64);
    const at = cut.lastIndexOf(" ");
    return (at > 24 ? cut.slice(0, at) : cut).trim();
  }
  return flat.slice(0, 24);
}

/**
 * Fits one line of display type into the card's width: starts at `size` and
 * steps down until the words fit, so a long feeling is never cut at the edge.
 */
function fitLine(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, size: number): number {
  let s = size;
  for (; s > 20; s -= 2) {
    ctx.font = `400 ${s}px 'Noto Serif SC', 'Songti SC', serif`;
    if (ctx.measureText(text).width <= maxWidth) break;
  }
  return s;
}

export function drawCard(ctx: CanvasRenderingContext2D, card: CardInput): void {
  const { palette, words, feeling, seed, intensity } = card;
  const w = CARD_WIDTH;
  const h = CARD_HEIGHT;

  ctx.save();
  ctx.clearRect(0, 0, w, h);

  // The night behind the glass.
  ctx.fillStyle = palette.sky;
  ctx.fillRect(0, 0, w, h);

  // The pane: one flat square of the window's own colour, inset like glass.
  ctx.fillStyle = palette.deep;
  ctx.fillRect(0, 168, w, h - 168);

  // A horizon line where the street's warmth sits.
  ctx.fillStyle = "rgba(231,179,102,0.10)";
  ctx.fillRect(0, h * 0.62, w, 6);

  // Rain: short slanted lines, denser as the feeling gets heavier.
  const rand = pseudo(seed);
  const count = Math.round(90 + intensity * 300);
  for (let i = 0; i < count; i += 1) {
    const x = rand() * w;
    const y = 168 + rand() * (h - 168);
    const len = 26 + rand() * 130;
    const heavy = rand() < 0.06 + intensity * 0.06;
    ctx.strokeStyle = heavy ? palette.glow : palette.rain;
    ctx.globalAlpha = heavy ? 0.85 : 0.16 + rand() * 0.28;
    ctx.lineWidth = heavy ? 5 : 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - len * 0.16, y + len);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Droplets resting on the glass.
  for (let i = 0; i < 24; i += 1) {
    const x = rand() * w;
    const y = 200 + rand() * (h - 300);
    const r = 2 + rand() * 6;
    ctx.fillStyle = palette.rain;
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // The feeling, pressed at the top of the card, shrunk to fit the pane.
  ctx.fillStyle = palette.ink;
  ctx.textBaseline = "top";
  const feelingSize = fitLine(ctx, feeling, w - 128, 96);
  ctx.font = `400 ${feelingSize}px 'Noto Serif SC', 'Songti SC', serif`;
  if (feeling) ctx.fillText(feeling, 64, 44);

  // The visitor's own words, on the glass: wrapped, then anchored above the
  // mark and shrunk until the whole block fits between the feeling and it.
  const maxWidth = w - 128;
  const bottom = h - 172; // above the rule and the mark
  const top = 44 + feelingSize + 72; // below the feeling
  const units = words.includes(" ") ? words.split(/(?<= )/u) : [...words];
  let size = 54;
  let lines: string[] = [];
  for (; size >= 26; size -= 4) {
    ctx.font = `400 ${size}px 'Noto Serif SC', 'Songti SC', serif`;
    lines = [];
    let line = "";
    for (const unit of units) {
      if (line && ctx.measureText(line + unit).width > maxWidth) {
        lines.push(line.trimEnd());
        line = unit;
      } else {
        line += unit;
      }
    }
    if (line.trim()) lines.push(line.trimEnd());
    const step = Math.round(size * 1.32);
    if (top + (lines.length - 1) * step + size <= bottom) break;
  }
  ctx.fillStyle = palette.ink;
  ctx.globalAlpha = 0.92;
  const step = Math.round(size * 1.32);
  let y = Math.max(top, bottom - size - (lines.length - 1) * step);
  for (const text of lines) {
    ctx.fillText(text, 64, y);
    y += step;
  }
  ctx.globalAlpha = 1;

  // The site's mark, bottom left.
  ctx.fillStyle = palette.glow;
  ctx.fillRect(64, h - 120, 72, 4);
  ctx.font = "400 30px 'Noto Sans SC', sans-serif";
  ctx.fillStyle = palette.ink;
  ctx.globalAlpha = 0.7;
  ctx.fillText("Same Rain", 64, h - 96);
  ctx.globalAlpha = 1;

  ctx.restore();
}

/** The card as a PNG blob, drawn off-screen at full size. */
export async function cardBlob(card: CardInput): Promise<Blob | null> {
  const canvas = document.createElement("canvas");
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  drawCard(ctx, card);
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), "image/png"));
}
