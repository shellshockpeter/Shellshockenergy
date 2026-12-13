import React from "react";
import "./fonts";
import { DISPLAY, MONO } from "./fonts";

// Shell Shock "chrome" palette: black base, graphite → white metallic accent,
// white glow instead of colour.
export const C = {
  black: "#050506",
  graphite: "#17171a",
  steel: "#2c2c31",
  ash: "#8b8b93",
  mist: "#c9c9d0",
  white: "#ffffff",
};

export const METAL_V =
  "linear-gradient(180deg,#ffffff 0%,#e4e4ea 38%,#9d9da6 72%,#5d5d66 100%)";
export const METAL_D =
  "linear-gradient(135deg,#ffffff 0%,#b9b9c1 35%,#4a4a52 70%,#d8d8de 100%)";

export const glow = (r = 1, a = 0.55) =>
  `drop-shadow(0 0 ${12 * r}px rgba(255,255,255,${a * 0.8}))`;

/** Gradient-filled display text with a white glow. */
export const Metal: React.FC<{
  children: React.ReactNode;
  size: number;
  style?: React.CSSProperties;
  glowR?: number;
  mono?: boolean;
  halo?: boolean; // dark outline so it reads on bright footage (no dim layer)
}> = ({ children, size, style, glowR = 1, mono, halo }) => (
  <span
    style={{
      fontFamily: mono ? MONO : DISPLAY,
      fontWeight: 700,
      fontSize: size,
      lineHeight: 1,
      background: METAL_V,
      WebkitBackgroundClip: "text",
      backgroundClip: "text",
      color: "transparent",
      WebkitTextFillColor: "transparent",
      filter: halo
        ? "drop-shadow(0 0 2px rgba(0,0,0,.95)) drop-shadow(0 0 4px rgba(0,0,0,.7)) drop-shadow(0 6px 14px rgba(0,0,0,.55))"
        : glow(glowR),
      ...style,
    }}
  >
    {children}
  </span>
);

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
export const easeInOut = (x: number) => {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

// Deterministic pseudo-random so renders are repeatable.
export const rand = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
