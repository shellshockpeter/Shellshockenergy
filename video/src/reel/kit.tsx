import React from "react";
import { useCurrentFrame } from "remotion";
import { ACCENT, BRAND, TEKO, UI } from "../fonts";

// ---- palette (the only colours used) -------------------------------------
export const BLACK = "#050505";
export const WHITE = "#FFFFFF";
export const RED = "#FF1F2D"; // hand-drawn marker only
export const GOLD_GRAD = "linear-gradient(90deg,#FFB700,#FFD466,#FFE299)";
export const GOLD = "#FFD466";
export const GOLD_DEEP = "#FFB700";
export const PAPER = "#F3EFE4";
export const BG = BLACK;

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const eo = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Clean entrance: short rise + fade (no bounce, no scale), optional fade-out. */
export const useSlam = (delay = 0, dur = Infinity) => {
  const f = useCurrentFrame() - delay;
  const p = eo(f / 12);
  const out = dur === Infinity ? 0 : clamp((f - (dur - 6)) / 6);
  return { f, scale: 1, y: (1 - p) * 34, opacity: f < 0 ? 0 : p * (1 - out) };
};

export const Slam: React.FC<{ delay?: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties; rot?: number }> = ({
  delay = 0, dur, children, style,
}) => {
  const s = useSlam(delay, dur);
  return <div style={{ opacity: s.opacity, transform: `translateY(${s.y}px)`, ...style }}>{children}</div>;
};

const softShadow = "0 6px 22px rgba(0,0,0,.45)";

/** Gold accent. Words: elegant italic serif. Numbers (num): Teko. */
export const Gold: React.FC<{ children: React.ReactNode; size: number; style?: React.CSSProperties; num?: boolean; upper?: boolean }> = ({
  children, size, style, num, upper,
}) => (
  <span
    style={{
      fontFamily: num ? TEKO : ACCENT, fontStyle: num ? "normal" : "italic", fontWeight: num ? 700 : 400,
      fontSize: num ? size * 1.3 : size * 1.12, lineHeight: num ? 0.85 : 1,
      background: GOLD_GRAD, WebkitBackgroundClip: "text", backgroundClip: "text",
      color: "transparent", WebkitTextFillColor: "transparent",
      display: "inline-block", whiteSpace: "nowrap", textTransform: upper ? "uppercase" : "none",
      letterSpacing: num ? size * 0.03 : 0,
      // background-clip:text only paints inside the element box, so give italic glyphs (tails of p/g/y/f, swashes) room and cancel it with negative margin
      padding: num ? `${size * 0.06}px ${size * 0.04}px` : `${size * 0.22}px ${size * 0.2}px ${size * 0.34}px ${size * 0.12}px`,
      margin: num ? `${-size * 0.06}px ${-size * 0.04}px` : `${-size * 0.22}px ${-size * 0.2}px ${-size * 0.34}px ${-size * 0.12}px`, ...style,
    }}
  >
    {children}
  </span>
);

/** Clean semibold UI sans, white (graphics text, not captions). */
export const Sans: React.FC<{ children: React.ReactNode; size: number; color?: string; style?: React.CSSProperties; num?: boolean; upper?: boolean }> = ({
  children, size, color = WHITE, style, num, upper,
}) => (
  <span
    style={{
      fontFamily: num ? TEKO : UI, fontWeight: num ? 600 : 700, fontSize: num ? size * 1.3 : size, lineHeight: num ? 0.85 : 1.05, color,
      display: "inline-block", whiteSpace: "nowrap", textTransform: upper ? "uppercase" : "none", letterSpacing: num ? size * 0.03 : -size * 0.01, ...style,
    }}
  >
    {children}
  </span>
);

/** Brand font (Anton stands in for Robot Reverse): logo / end card only. */
export const Brand: React.FC<{ children: React.ReactNode; size: number; color?: string; gold?: boolean; style?: React.CSSProperties }> = ({
  children, size, color = WHITE, gold, style,
}) => (
  <span
    style={{
      fontFamily: BRAND, fontSize: size, lineHeight: 1, letterSpacing: size * 0.02, textTransform: "uppercase",
      color: gold ? "transparent" : color, background: gold ? GOLD_GRAD : undefined,
      WebkitBackgroundClip: gold ? "text" : undefined, backgroundClip: gold ? "text" : undefined,
      WebkitTextFillColor: gold ? "transparent" : undefined, display: "inline-block", whiteSpace: "nowrap", textShadow: gold ? undefined : softShadow, ...style,
    }}
  >
    {children}
  </span>
);

/** Dark glass card (soft border, big radius, no glow). */
export const Panel: React.FC<{ w: number; h: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ w, h, children, style }) => (
  <div
    style={{
      width: w, height: h, borderRadius: 34, position: "relative", overflow: "hidden",
      background: "linear-gradient(180deg,rgba(30,30,33,.94),rgba(14,14,16,.96))",
      border: "1.5px solid rgba(255,255,255,.14)", boxShadow: "0 30px 70px rgba(0,0,0,.55)", ...style,
    }}
  >
    {children}
  </div>
);

export const Kicker: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({
  children, size = 30, color = "rgba(255,255,255,.7)", style,
}) => (
  <span style={{ fontFamily: UI, fontWeight: 700, fontSize: size, letterSpacing: size * 0.22, color, textTransform: "uppercase", ...style }}>{children}</span>
);

export const fadeOut = (f: number, dur: number, n = 6) => 1 - clamp((f - (dur - n)) / n);
