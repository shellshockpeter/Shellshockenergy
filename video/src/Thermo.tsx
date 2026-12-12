import React from "react";
import { MONO } from "./fonts";
import { Flame } from "./Icons";
import { usePop } from "./StatCard";
import { C, Metal, clamp01, easeOut, rand } from "./theme";

const R = 150; // gauge radius
const TICKS = 60;

/** Free-floating thermogenic graphic: heat gauge + rising shimmer + embers. */
export const Thermo: React.FC<{ dur: number }> = ({ dur }) => {
  const p = usePop(dur);
  const f = p.frame;
  const fill = easeOut((f - 4) / 34); // gauge sweeps up
  const lit = Math.round(fill * TICKS * 0.82);
  const pulse = 0.5 + 0.5 * Math.sin(f / 5);
  const CX = 330;
  const CY = 330;

  return (
    <div
      style={{
        width: 660,
        height: 560,
        position: "relative",
        opacity: p.opacity,
        transform: p.transform,
        filter: p.filter,
      }}
    >
      {/* dark backing so the white graphic reads on bright footage */}
      <div
        style={{
          position: "absolute",
          left: -90,
          right: -90,
          top: -60,
          bottom: -40,
          background:
            "radial-gradient(closest-side,rgba(0,0,0,.84) 0%,rgba(8,8,10,.66) 55%,rgba(0,0,0,0) 100%)",
        }}
      />
      <svg
        width={660}
        height={430}
        style={{ overflow: "visible", position: "relative" }}
      >
        <defs>
          <radialGradient id="core" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#fff" stopOpacity={0.55 + pulse * 0.25} />
            <stop offset="0.5" stopColor="#fff" stopOpacity={0.12} />
            <stop offset="1" stopColor="#fff" stopOpacity={0} />
          </radialGradient>
          <filter id="tg" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation={5} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* heat core */}
        <circle cx={CX} cy={CY - 60} r={230 + pulse * 20} fill="url(#core)" />

        {/* rising shimmer waves */}
        {[0, 1, 2, 3, 4].map((i) => {
          const speed = 2.2 + i * 0.35;
          const k = (((f * speed) / 60 + i * 0.21) % 1 + 1) % 1;
          const x0 = CX - 150 + i * 75;
          const y0 = CY + 30 - k * 330;
          let d = `M${x0} ${y0}`;
          for (let s = 1; s <= 8; s++) {
            const yy = y0 + s * 26;
            const xx = x0 + Math.sin(s * 1.1 + f / 6 + i) * 16;
            d += ` L${xx.toFixed(1)} ${yy.toFixed(1)}`;
          }
          return (
            <path
              key={i}
              d={d}
              fill="none"
              stroke="#fff"
              strokeWidth={4}
              strokeLinecap="round"
              opacity={Math.sin(k * Math.PI) * 0.55}
              filter="url(#tg)"
            />
          );
        })}

        {/* gauge ticks */}
        <g filter="url(#tg)">
          {Array.from({ length: TICKS }, (_, i) => {
            // 270° arc, opening at the bottom
            const a = ((135 + (i / (TICKS - 1)) * 270) * Math.PI) / 180;
            const on = i < lit;
            const long = i % 5 === 0;
            const r1 = R - (long ? 26 : 16);
            return (
              <line
                key={i}
                x1={CX + Math.cos(a) * r1}
                y1={CY + Math.sin(a) * r1}
                x2={CX + Math.cos(a) * R}
                y2={CY + Math.sin(a) * R}
                stroke={on ? "#fff" : "rgba(255,255,255,.18)"}
                strokeWidth={long ? 6 : 4}
                strokeLinecap="round"
              />
            );
          })}
        </g>

        {/* embers */}
        {Array.from({ length: 22 }, (_, i) => {
          const life = 38 + rand(i) * 30;
          const k = ((f + rand(i + 9) * life) % life) / life;
          const x = CX + (rand(i + 3) - 0.5) * 230 + Math.sin(f / 9 + i) * 12;
          const y = CY + 10 - k * (170 + rand(i + 5) * 190);
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={2.5 + rand(i + 7) * 3.5}
              fill="#fff"
              opacity={Math.sin(k * Math.PI) * 0.9}
              filter="url(#tg)"
            />
          );
        })}
      </svg>

      {/* flame */}
      <div
        style={{
          position: "absolute",
          left: CX - 70,
          top: CY - 100,
          transform: `scale(${1 + pulse * 0.06})`,
          filter: `drop-shadow(0 0 ${18 + pulse * 16}px rgba(255,255,255,.9))`,
        }}
      >
        <Flame size={140} />
      </div>

      {/* label */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 408,
          textAlign: "center",
          opacity: clamp01((f - 8) / 8),
        }}
      >
        <Metal size={72}>THERMOGENIC</Metal>
        <div
          style={{
            marginTop: 18,
            fontFamily: MONO,
            fontSize: 25,
            letterSpacing: 7,
            color: C.mist,
          }}
        >
          HEAT ▲ {"▮".repeat(Math.round(fill * 5))}
          <span style={{ opacity: 0.25 }}>{"▮".repeat(5 - Math.round(fill * 5))}</span>
        </div>
      </div>
    </div>
  );
};
