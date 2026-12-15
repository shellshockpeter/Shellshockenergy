import React from "react";
import { useCurrentFrame } from "remotion";
import { RED, clamp, eo, hash } from "./kit";

/**
 * Red marker toolkit. Every mark measures its box and draws wobbly pixel-space paths
 * (no stretched SVGs), drawing on over ~7 frames via stroke-dashoffset.
 */
const DRAW = 7;
const prog = (f: number, at: number, n = DRAW) => eo((f - at) / n);
const j = (seed: number, i: number, amt: number) => (hash(seed * 13.7 + i * 3.1) - 0.5) * 2 * amt;

const useBox = () => {
  const ref = React.useRef<HTMLDivElement>(null);
  const [s, setS] = React.useState({ w: 0, h: 0 });
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (el && (el.offsetWidth !== s.w || el.offsetHeight !== s.h)) setS({ w: el.offsetWidth, h: el.offsetHeight });
  });
  return [ref, s] as const;
};

const Layer: React.FC<{ pos: React.CSSProperties; children: (w: number, h: number) => React.ReactNode }> = ({ pos, children }) => {
  const [ref, { w, h }] = useBox();
  return (
    <div ref={ref} style={{ position: "absolute", pointerEvents: "none", ...pos }}>
      {w > 0 && (
        <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {children(w, h)}
        </svg>
      )}
    </div>
  );
};

const st = (w: number) => ({ stroke: RED, strokeWidth: w, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const });
const dash = (p: number) => ({ pathLength: 1, strokeDasharray: "1", strokeDashoffset: 1 - clamp(p) });

/** Sharpie swipe BEHIND a word (rough edges, slight tilt). */
export const MarkerHighlight: React.FC<{ children: React.ReactNode; at?: number; seed?: number; tilt?: number; pad?: number; opacity?: number }> = ({
  children, at = 0, seed = 1, tilt = -1.6, pad = 6, opacity = 0.93,
}) => {
  const f = useCurrentFrame();
  const p = prog(f, at);
  const [ref, { w, h }] = useBox();
  const N = 8;
  let d = "";
  if (w > 0) {
    const top: string[] = [], bot: string[] = [];
    for (let i = 0; i <= N; i++) {
      const x = -4 + ((w + 8) * i) / N;
      top.push(`${x.toFixed(1)} ${(h * 0.12 + j(seed, i, h * 0.05)).toFixed(1)}`);
      bot.push(`${(w + 4 - ((w + 8) * i) / N).toFixed(1)} ${(h * 0.96 + j(seed, i + 20, h * 0.05)).toFixed(1)}`);
    }
    d = `M-6 ${(h * 0.3).toFixed(1)} L${top.join(" L")} L${w + 7} ${(h * 0.52 + j(seed, 91, h * 0.06)).toFixed(1)} L${bot.join(" L")} Z`;
  }
  return (
    <span ref={ref as unknown as React.Ref<HTMLSpanElement>} style={{ position: "relative", display: "inline-block", padding: `0 ${pad}px` }}>
      {w > 0 && (
        <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", transform: `rotate(${tilt}deg)`, opacity, clipPath: `inset(-10% ${100 - 112 * p}% -10% 0)` }}>
          <path d={d} fill={RED} />
        </svg>
      )}
      <span style={{ position: "relative" }}>{children}</span>
    </span>
  );
};

/** Wobbly scribble underline (parent must be position:relative). */
export const MarkerUnderline: React.FC<{ at?: number; seed?: number; width?: number }> = ({ at = 0, seed = 2, width = 9 }) => {
  const f = useCurrentFrame();
  const p = prog(f, at);
  return (
    <Layer pos={{ left: "-3%", width: "106%", top: "84%", height: "34%" }}>
      {(w, h) => {
        const pts = Array.from({ length: 8 }, (_, i) => `${((i / 7) * w).toFixed(1)} ${(h * 0.3 + j(seed, i, h * 0.18) + (i % 2 ? h * 0.12 : -h * 0.04)).toFixed(1)}`);
        const d = `M${pts[0]} L${pts.slice(1).join(" L")} L${(w * 0.97).toFixed(1)} ${(h * 0.52).toFixed(1)} L${(w * 0.05).toFixed(1)} ${(h * 0.72).toFixed(1)} L${(w * 0.9).toFixed(1)} ${(h * 0.76).toFixed(1)}`;
        return <path d={d} {...st(width)} {...dash(p)} />;
      }}
    </Layer>
  );
};

/** Strike-through scribble across a word. */
export const MarkerStrike: React.FC<{ at?: number; seed?: number; width?: number }> = ({ at = 0, seed = 3, width = 10 }) => {
  const f = useCurrentFrame();
  const p = prog(f, at);
  return (
    <Layer pos={{ left: "-5%", width: "110%", top: "18%", height: "64%" }}>
      {(w, h) => (
        <path
          d={`M0 ${(h * 0.5 + j(seed, 1, h * 0.12)).toFixed(1)} L${w} ${(h * 0.38 + j(seed, 2, h * 0.1)).toFixed(1)} L${(w * 0.02).toFixed(1)} ${(h * 0.62 + j(seed, 3, h * 0.1)).toFixed(1)} L${(w * 0.98).toFixed(1)} ${(h * 0.5 + j(seed, 4, h * 0.08)).toFixed(1)}`}
          {...st(width)} {...dash(p)}
        />
      )}
    </Layer>
  );
};

/** Loose hand-drawn circle (starts top-left, overshoots its start like a real swirl). */
export const MarkerCircle: React.FC<{ at?: number; seed?: number; width?: number; pos?: React.CSSProperties }> = ({ at = 0, seed = 4, width = 9, pos }) => {
  const f = useCurrentFrame();
  const p = prog(f, at, 8);
  return (
    <Layer pos={{ left: "-7%", width: "114%", top: "-22%", height: "144%", ...pos }}>
      {(w, h) => {
        const N = 26;
        const pts: string[] = [];
        for (let i = 0; i <= N; i++) {
          const a = -2.5 + (i / N) * (Math.PI * 2 + 1.0);
          const k = i / N;
          const rx = (w / 2) * (0.96 + 0.06 * k) + j(seed, i, w * 0.012);
          const ry = (h / 2) * (0.94 + 0.08 * k) + j(seed, i + 50, h * 0.02);
          pts.push(`${(w / 2 + Math.cos(a) * rx).toFixed(1)} ${(h / 2 + Math.sin(a) * ry).toFixed(1)}`);
        }
        return <path d={"M" + pts.join(" L")} {...st(width)} {...dash(p)} />;
      }}
    </Layer>
  );
};

/** Hand-drawn X over its (relatively positioned) parent. */
export const MarkerX: React.FC<{ at?: number; seed?: number; width?: number }> = ({ at = 0, seed = 5, width = 12 }) => {
  const f = useCurrentFrame();
  const p1 = prog(f, at, 5), p2 = prog(f, at + 5, 5);
  return (
    <Layer pos={{ inset: 0 }}>
      {(w, h) => (
        <>
          <path d={`M${(w * 0.04 + j(seed, 1, 8)).toFixed(1)} ${(h * 0.06 + j(seed, 2, 8)).toFixed(1)} L${(w * 0.96 + j(seed, 3, 8)).toFixed(1)} ${(h * 0.94 + j(seed, 4, 8)).toFixed(1)}`} {...st(width)} {...dash(p1)} />
          <path d={`M${(w * 0.95 + j(seed, 5, 8)).toFixed(1)} ${(h * 0.05 + j(seed, 6, 8)).toFixed(1)} L${(w * 0.05 + j(seed, 7, 8)).toFixed(1)} ${(h * 0.95 + j(seed, 8, 8)).toFixed(1)}`} {...st(width)} {...dash(p2)} />
        </>
      )}
    </Layer>
  );
};

/** Curved marker arrow, head draws after the shaft. */
export const MarkerArrow: React.FC<{ at?: number; seed?: number; width?: number }> = ({ at = 0, seed = 6, width = 10 }) => {
  const f = useCurrentFrame();
  const p = prog(f, at, 7), ph = prog(f, at + 6, 4);
  return (
    <Layer pos={{ inset: 0 }}>
      {(w, h) => (
        <>
          <path d={`M${w * 0.04} ${h * 0.78} C ${w * 0.3} ${h * 0.12}, ${w * 0.62} ${h * 0.16}, ${w * 0.92} ${h * 0.56}`} {...st(width)} {...dash(p)} />
          <path d={`M${w * 0.78} ${h * 0.36 + j(seed, 5, 3)} L${w * 0.93} ${h * 0.58} L${w * 0.77} ${h * 0.8 + j(seed, 7, 3)}`} {...st(width)} {...dash(ph)} />
        </>
      )}
    </Layer>
  );
};

/** Marker polyline for charts (SVG parent, user-space coords). */
export const MarkerLine: React.FC<{ d: string; progress: number; width?: number }> = ({ d, progress, width = 16 }) => (
  <path d={d} stroke={RED} strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.95} {...dash(progress)} />
);
