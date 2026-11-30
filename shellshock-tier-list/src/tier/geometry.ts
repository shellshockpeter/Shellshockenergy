import { Easing } from "remotion";
import { CHART, FX, INGREDIENTS, Ingredient, TIERS, slotIndex } from "./data";

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeOut = Easing.out(Easing.cubic);
export const easeInOut = Easing.inOut(Easing.cubic);
export const easeIn = (t: number) => Math.pow(clamp(t), 2.2);
export const smooth = (t: number) => {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
};
export const prog = (f: number, from: number, dur: number) =>
  clamp((f - from) / dur);

// ───────────────────────── shake ─────────────────────────
export const shakeAt = (f: number) => {
  let dx = 0;
  let dy = 0;
  for (const ing of INGREDIENTS) {
    const age = f - ing.slam;
    if (age >= 0 && age < FX.shake) {
      const amp = 6 * (1 - age / FX.shake);
      dx += amp * Math.cos(age * 2.7 + 0.6);
      dy += amp * Math.sin(age * 3.9 + 0.2);
    }
  }
  return { dx, dy };
};

// ───────────────────────── layout (chart is fixed at the top) ─────────────────────────
export type Rect = { x: number; y: number; w: number; h: number };

export type Geo = {
  rect: Rect;
  pad: number;
  headerH: number;
  gap: number;
  rowH: number;
  rowsTop: number;
  rowX: number;
  rowW: number;
  tileW: number;
  areaX: number;
  areaW: number;
  landScale: number; // card scale once it is sitting on a row
  pill: { cx: number; cy: number; w: number; h: number };
};

export const CARD_W = 220; // product-photo card (portrait)
export const CARD_H = 260;
// Where a card waits, just under the chart and LEFT of the face zone (x < 46%).
export const HOLD = { x: 262, y: CHART.y + CHART.h + 150 };
export const HOLD_SCALE = 0.9;

export const geoAt = (f: number): Geo => {
  const sh = shakeAt(f);
  const rect: Rect = { ...CHART, x: CHART.x + sh.dx, y: CHART.y + sh.dy };
  const pad = 8;
  const headerH = 44;
  const gap = 4;
  const rowsTop = rect.y + pad + headerH;
  const rowsH = rect.h - 2 * pad - headerH;
  const rowH = (rowsH - 6 * gap) / 7;
  const rowX = rect.x + pad;
  const rowW = rect.w - 2 * pad;
  const tileW = rowH;
  const areaX = rowX + tileW + 6;
  const areaW = rowW - tileW - 6 - 6;
  return {
    rect,
    pad,
    headerH,
    gap,
    rowH,
    rowsTop,
    rowX,
    rowW,
    tileW,
    areaX,
    areaW,
    landScale: (rowH * 1.7) / CARD_H,
    pill: {
      cx: rect.x + rect.w - pad - 104,
      cy: rect.y + pad + headerH / 2,
      w: 208,
      h: 34,
    },
  };
};

export const tierIndex = (tier: string) => TIERS.indexOf(tier as never);
export const rowCenterY = (g: Geo, r: number) =>
  g.rowsTop + r * (g.rowH + g.gap) + g.rowH / 2;
export const rowAreaCenterX = (g: Geo) => g.areaX + g.areaW / 2;
/** Chips sit side by side at the left of the row; slot 0, 1 (max 2 shown). */
export const slotCenterX = (g: Geo, slot: number) =>
  g.areaX + 4 + (g.rowH - 8) / 2 + slot * (g.rowH - 8 + 8);

// ───────────────────────── card paths ─────────────────────────
export type CardState = {
  x: number;
  y: number;
  scale: number;
  opacity: number;
  aura: number;
  ghost: boolean;
  vib: { x: number; y: number };
  mode: "hold" | "deck-travel" | "ghost" | "flight" | "impact" | "shrink";
  age: number;
};

// A card lands exactly where its chip will sit in its row.
export const targetOf = (g: Geo, ing: Ingredient) => ({
  x: slotCenterX(g, slotIndex(ing)),
  y: rowCenterY(g, tierIndex(ing.tier)),
});

const pillCenter = (g: Geo) => ({ x: g.pill.cx, y: g.pill.cy });

// Ghost hover path for Beta-Alanine (row-space)
const GHOST_B = 2;
const GHOST_A = 1;
const DRIFT_END = 1.5;

const ghostRow = (ing: Ingredient, f: number): number => {
  const gh = ing.ghost!;
  if (f < gh.slideUp) return GHOST_B;
  if (f < gh.vibrateEnd) {
    return lerp(GHOST_B, GHOST_A, easeOut(prog(f, gh.slideUp, 14)));
  }
  return lerp(
    GHOST_A,
    DRIFT_END,
    easeInOut(prog(f, gh.vibrateEnd, ing.launch - gh.vibrateEnd)),
  );
};

export const T_TO_DECK = 14;

export const cardStateAt = (
  ing: Ingredient,
  f: number,
  g: Geo,
): CardState | null => {
  const skipHold = !ing.deck && ing.launch - ing.fullStart < 8;
  const appear = skipHold ? ing.launch : ing.fullStart;
  const end = ing.slam + FX.chipAt + FX.chipDur;
  if (f < appear || f >= end) return null;

  const tgt = targetOf(g, ing);
  const land = g.landScale;
  const age = f - ing.slam;
  const none = { x: 0, y: 0 };
  const mk = (c: Partial<CardState>): CardState => ({
    x: HOLD.x,
    y: HOLD.y,
    scale: HOLD_SCALE,
    opacity: 1,
    aura: 1,
    ghost: false,
    vib: none,
    mode: "hold",
    age,
    ...c,
  });

  // ── slam sequence ──
  if (f >= ing.launch) {
    const fp = prog(f, ing.launch, FX.launchLead);
    if (f < ing.slam) {
      let start: { x: number; y: number };
      let s0: number;
      if (ing.ghost) {
        start = {
          x: rowAreaCenterX(g),
          y: rowCenterY(g, ghostRow(ing, ing.launch)),
        };
        s0 = land;
      } else if (ing.deck) {
        start = pillCenter(g);
        s0 = land * 0.6;
      } else {
        start = HOLD;
        s0 = skipHold ? HOLD_SCALE * 0.85 : HOLD_SCALE;
      }
      const e = easeIn(fp);
      const lockFade = ing.ghost ? clamp((f - ing.launch) / 3) : 1;
      return mk({
        x: lerp(start.x, tgt.x, e),
        y: lerp(start.y, tgt.y, e),
        scale: lerp(s0, land, e),
        opacity: ing.ghost
          ? lerp(0.58, 1, lockFade)
          : skipHold
            ? clamp((f - ing.launch + 1) / 2)
            : 1,
        ghost: ing.ghost ? lockFade < 1 : false,
        mode: "flight",
      });
    }
    if (age < FX.chipAt) {
      const sc = 1 + 0.25 * (1 - easeOut(prog(f, ing.slam, FX.settle)));
      return mk({ x: tgt.x, y: tgt.y, scale: land * sc, mode: "impact" });
    }
    const p = prog(f, ing.slam + FX.chipAt, FX.chipDur);
    const e = easeInOut(p);
    return mk({
      x: lerp(tgt.x, slotCenterX(g, slotIndex(ing)), e),
      y: tgt.y,
      scale: lerp(land, land * 0.55, e),
      opacity: 1 - smooth((p - 0.35) / 0.65),
      mode: "shrink",
      aura: 1 - p,
    });
  }

  // ── before launch ──
  const hold = (extra: Partial<CardState> = {}) => {
    const pop = easeOut(prog(f, appear, 10));
    return mk({
      y: HOLD.y + Math.sin((f - appear) / 9) * 4,
      scale: HOLD_SCALE * lerp(0.6, 1, pop) * (1 + 0.03 * Math.sin((f - appear) / 6)),
      opacity: pop,
      mode: "hold",
      ...extra,
    });
  };
  if (!ing.deck || f < ing.cornerStart) return hold();

  if (f < ing.cornerStart + T_TO_DECK) {
    const m = easeInOut(prog(f, ing.cornerStart, T_TO_DECK));
    const c = pillCenter(g);
    return mk({
      x: lerp(HOLD.x, c.x, m),
      y: lerp(HOLD.y, c.y, m),
      scale: lerp(HOLD_SCALE, land * 0.6, m),
      opacity: 1 - smooth((m - 0.7) / 0.3),
      mode: "deck-travel",
    });
  }
  if (ing.ghost && f >= ing.ghost.start) {
    const gh = ing.ghost;
    const row = ghostRow(ing, f);
    const fly = easeOut(prog(f, gh.start, 14));
    const c = pillCenter(g);
    let vx = 0;
    let vy = 0;
    if (f >= gh.vibrateStart && f < gh.vibrateEnd) {
      const k = f - gh.vibrateStart;
      vx = Math.sin(k * 5.1) * 3;
      vy = Math.cos(k * 7.3) * 2;
    }
    return mk({
      x: lerp(c.x, rowAreaCenterX(g), fly),
      y: lerp(c.y, rowCenterY(g, row), fly),
      scale: lerp(land * 0.6, land, fly),
      opacity: 0.58 * clamp((f - gh.start + 1) / 3),
      ghost: true,
      vib: { x: vx, y: vy },
      mode: "ghost",
      aura: 0.5,
    });
  }
  return null; // sitting as the ON DECK pill
};

/** ON DECK pill visibility 0..1 */
export const deckPillAt = (ing: Ingredient, f: number): number => {
  if (!ing.deck) return 0;
  const gone = ing.ghost ? ing.ghost.start : ing.launch;
  if (f >= gone || f < ing.cornerStart) return 0;
  if (f < ing.cornerStart + T_TO_DECK) {
    return smooth((prog(f, ing.cornerStart, T_TO_DECK) - 0.7) / 0.3);
  }
  return 1;
};

// ───────────────────────── row flare / chips ─────────────────────────
export const rowFlareAt = (tier: string, f: number): number => {
  let v = 0;
  for (const ing of INGREDIENTS) {
    if (ing.tier !== tier) continue;
    const age = f - ing.slam;
    if (age >= 0 && age < FX.rowFlare) {
      const k =
        age < 2 ? 0.6 + 0.4 * (age / 2) : 1 - (age - 2) / (FX.rowFlare - 2);
      v = Math.max(v, k);
    }
  }
  return v;
};

export const chipAt = (ing: Ingredient, f: number): number => {
  const p = prog(f, ing.slam + FX.chipAt + 2, FX.chipDur - 1);
  return p <= 0 ? 0 : easeOut(p);
};
