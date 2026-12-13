import React from "react";
import { MONO } from "./fonts";
import { Frame, usePop } from "./StatCard";
import { C } from "./theme";

export const PANEL_W = 920;
export const RED = "#ff2d2d";

/** Shared dark-glass panel (pop in / out) that sits above the speaker's head. */
export const Panel: React.FC<{ dur: number; h: number; children: React.ReactNode }> = ({
  dur,
  h,
  children,
}) => {
  const p = usePop(dur);
  return (
    <div style={{ opacity: p.opacity, transform: p.transform, filter: p.filter }}>
      <Frame w={PANEL_W + 4} h={h + 4} radius={36} shine={(p.frame - 8) / 22}>
        {children}
      </Frame>
    </div>
  );
};

export const Pill: React.FC<{ text: string; red?: boolean; style?: React.CSSProperties }> = ({
  text,
  red,
  style,
}) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 12,
      padding: "9px 20px",
      borderRadius: 999,
      border: `1.5px solid ${red ? "rgba(255,45,45,.75)" : "rgba(255,255,255,.35)"}`,
      background: red ? "rgba(255,45,45,.14)" : "rgba(255,255,255,.07)",
      fontFamily: MONO,
      fontSize: 22,
      letterSpacing: 4,
      color: red ? "#ff9a9a" : C.mist,
      ...style,
    }}
  >
    <span
      style={{
        width: 12,
        height: 12,
        borderRadius: 99,
        background: red ? RED : "#fff",
        boxShadow: red ? `0 0 12px ${RED}` : "0 0 12px #fff",
      }}
    />
    {text}
  </div>
);

export const Segs: React.FC<{ n: number; lit: number; w: number; red?: boolean }> = ({
  n,
  lit,
  w,
  red,
}) => {
  const gap = 5;
  const sw = (w - gap * (n - 1)) / n;
  return (
    <div style={{ display: "flex", gap }}>
      {Array.from({ length: n }, (_, i) => (
        <div
          key={i}
          style={{
            width: sw,
            height: 14,
            borderRadius: 3,
            background:
              i < lit
                ? red
                  ? `linear-gradient(180deg,#ff8a8a,${RED})`
                  : "linear-gradient(180deg,#fff,#a8a8b1)"
                : "rgba(255,255,255,.10)",
            boxShadow: i < lit ? (red ? `0 0 10px ${RED}` : "0 0 10px rgba(255,255,255,.6)") : "none",
          }}
        />
      ))}
    </div>
  );
};
