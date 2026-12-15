import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, MONO } from "../fonts";

export const NEON = "#39ff14";
export const BG = "#050505";
export const RED = "#ff2b2b";
export const GOLD = "linear-gradient(180deg,#fff1b8 0%,#f2c94c 45%,#b3841a 100%)";
export const GOLD_SOLID = "#f2c94c";

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const eo = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Slam-in: overshooting scale from big, quick fade, optional exit. */
export const useSlam = (delay = 0, dur = Infinity) => {
  const f = useCurrentFrame() - delay;
  const { fps } = useVideoConfig();
  const k = spring({ frame: f, fps, config: { damping: 9, stiffness: 260, mass: 0.6 } });
  const out = dur === Infinity ? 0 : clamp((f - (dur - 6)) / 6);
  return {
    f,
    scale: (1.9 - 0.9 * k) * (1 - 0.1 * out),
    opacity: f < 0 ? 0 : clamp(f / 3) * (1 - out),
  };
};

export const Slam: React.FC<{
  delay?: number;
  dur?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
  rot?: number;
}> = ({ delay = 0, dur, children, style, rot = 0 }) => {
  const s = useSlam(delay, dur);
  return (
    <div style={{ opacity: s.opacity, transform: `scale(${s.scale}) rotate(${rot}deg)`, ...style }}>{children}</div>
  );
};

export const Heavy: React.FC<{
  children: React.ReactNode;
  size: number;
  color?: string;
  glow?: boolean;
  gold?: boolean;
  style?: React.CSSProperties;
}> = ({ children, size, color = "#fff", glow, gold, style }) => (
  <span
    style={{
      fontFamily: BRAND,
      fontSize: size,
      lineHeight: 1,
      letterSpacing: size * 0.01,
      color: gold ? "transparent" : color,
      background: gold ? GOLD : undefined,
      WebkitBackgroundClip: gold ? "text" : undefined,
      backgroundClip: gold ? "text" : undefined,
      textShadow: glow ? `0 0 ${size * 0.18}px ${color}, 0 0 ${size * 0.45}px ${color}88` : undefined,
      filter: gold ? "drop-shadow(0 4px 0 rgba(0,0,0,.6))" : undefined,
      textTransform: "uppercase",
      display: "inline-block",
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </span>
);

/** Vox-style RGB-split glitch. */
export const GlitchText: React.FC<{
  text: string;
  size: number;
  color?: string;
  amount: number; // 0..1
  seed?: number;
}> = ({ text, size, color = NEON, amount, seed = 0 }) => {
  const f = useCurrentFrame();
  const on = hash(Math.floor(f / 2) + seed) < 0.25 + 0.6 * amount;
  const dx = on ? (hash(f + seed) - 0.5) * 36 * amount : 0;
  const dy = on ? (hash(f * 3 + seed) - 0.5) * 12 * amount : 0;
  const slice = on && hash(f + 9 + seed) > 0.5 ? `inset(${Math.floor(hash(f) * 60)}% 0 ${Math.floor(hash(f + 4) * 30)}% 0)` : "none";
  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <div style={{ position: "absolute", left: dx, top: dy, color: "#ff2bd6", mixBlendMode: "screen", clipPath: slice }}>
        <Heavy size={size} color="#ff2bd6">{text}</Heavy>
      </div>
      <div style={{ position: "absolute", left: -dx, top: -dy, color: "#00e5ff", mixBlendMode: "screen", clipPath: slice }}>
        <Heavy size={size} color="#00e5ff">{text}</Heavy>
      </div>
      <Heavy size={size} color={color} glow>{text}</Heavy>
    </div>
  );
};

export const Chip: React.FC<{ children: React.ReactNode; tone?: "green" | "red" | "gold" | "dark"; size?: number }> = ({
  children,
  tone = "green",
  size = 44,
}) => {
  const bg = tone === "green" ? NEON : tone === "red" ? RED : tone === "gold" ? GOLD : "#0d0d0d";
  const fg = tone === "dark" ? NEON : "#050505";
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: `${size * 0.18}px ${size * 0.5}px`,
        borderRadius: 14,
        background: bg,
        color: fg,
        border: tone === "dark" ? `2px solid ${NEON}` : "none",
        fontFamily: BRAND,
        fontSize: size,
        letterSpacing: size * 0.04,
        textTransform: "uppercase",
        boxShadow: tone === "green" ? `0 0 28px ${NEON}88` : tone === "red" ? `0 0 28px ${RED}88` : "0 6px 20px rgba(0,0,0,.5)",
      }}
    >
      {children}
    </div>
  );
};

export const Card: React.FC<{
  w: number;
  h: number;
  children: React.ReactNode;
  border?: string;
  style?: React.CSSProperties;
}> = ({ w, h, children, border = NEON, style }) => (
  <div
    style={{
      width: w,
      height: h,
      borderRadius: 26,
      background: "linear-gradient(180deg,#0e0e0e,#050505)",
      border: `3px solid ${border}`,
      boxShadow: `0 0 34px ${border}66, 0 18px 40px rgba(0,0,0,.6)`,
      position: "relative",
      overflow: "hidden",
      ...style,
    }}
  >
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 6, background: GOLD }} />
    {children}
  </div>
);

export const Mono: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({
  children,
  size = 26,
  color = "#bdbdbd",
  style,
}) => (
  <span style={{ fontFamily: MONO, fontSize: size, color, letterSpacing: size * 0.12, ...style }}>{children}</span>
);

export const lerp = interpolate;
