import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, SANS, SERIF } from "../fonts";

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

/** Entrance with a spring overshoot (scale from large), quick fade, optional exit. */
export const useSlam = (delay = 0, dur = Infinity) => {
  const f = useCurrentFrame() - delay;
  const { fps } = useVideoConfig();
  const k = spring({ frame: f, fps, config: { damping: 10, stiffness: 240, mass: 0.65 } });
  const out = dur === Infinity ? 0 : clamp((f - (dur - 6)) / 6);
  return { f, scale: (1.5 - 0.5 * k) * (1 - 0.06 * out), opacity: f < 0 ? 0 : clamp(f / 3) * (1 - out) };
};

export const Slam: React.FC<{ delay?: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties; rot?: number }> = ({
  delay = 0, dur, children, style, rot = 0,
}) => {
  const s = useSlam(delay, dur);
  return <div style={{ opacity: s.opacity, transform: `scale(${s.scale}) rotate(${rot}deg)`, ...style }}>{children}</div>;
};

const softShadow = "0 6px 22px rgba(0,0,0,.45)";

/** Gold-gradient serif display type (headlines, numbers). */
export const Gold: React.FC<{ children: React.ReactNode; size: number; style?: React.CSSProperties; sans?: boolean }> = ({
  children, size, style, sans,
}) => (
  <span
    style={{
      fontFamily: sans ? SANS : SERIF, fontWeight: sans ? 800 : 900, fontSize: size, lineHeight: 1,
      background: GOLD_GRAD, WebkitBackgroundClip: "text", backgroundClip: "text",
      color: "transparent", WebkitTextFillColor: "transparent",
      filter: "drop-shadow(0 6px 10px rgba(0,0,0,.55))",
      display: "inline-block", whiteSpace: "nowrap", textTransform: "uppercase", letterSpacing: size * 0.01, ...style,
    }}
  >
    {children}
  </span>
);

/** Bold clean sans, white. */
export const Sans: React.FC<{ children: React.ReactNode; size: number; color?: string; style?: React.CSSProperties; serif?: boolean }> = ({
  children, size, color = WHITE, style, serif,
}) => (
  <span
    style={{
      fontFamily: serif ? SERIF : SANS, fontWeight: serif ? 900 : 800, fontSize: size, lineHeight: 1, color,
      textShadow: softShadow, display: "inline-block", whiteSpace: "nowrap", textTransform: "uppercase", letterSpacing: size * 0.01, ...style,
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

/** Black panel with a thin gold hairline border (square-ish corners, no glow). */
export const Panel: React.FC<{ w: number; h: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ w, h, children, style }) => (
  <div
    style={{
      width: w, height: h, background: BLACK, borderRadius: 6, position: "relative", overflow: "hidden",
      border: `2px solid ${GOLD_DEEP}`, boxShadow: "0 24px 60px rgba(0,0,0,.6)", ...style,
    }}
  >
    <div style={{ position: "absolute", inset: 8, border: "1px solid rgba(255,212,102,.35)", borderRadius: 3, pointerEvents: "none" }} />
    {children}
  </div>
);

export const Kicker: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({
  children, size = 30, color = "rgba(255,255,255,.7)", style,
}) => (
  <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, letterSpacing: size * 0.28, color, textTransform: "uppercase", ...style }}>{children}</span>
);

export const fadeOut = (f: number, dur: number, n = 6) => 1 - clamp((f - (dur - n)) / n);
