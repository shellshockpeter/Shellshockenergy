import React from "react";
import { DISPLAY, MONO } from "./fonts";
import { Frame, usePop } from "./StatCard";
import { C, Metal, clamp01, easeInOut } from "./theme";

type V = [number, number];
const GREEN = "#2dff6e";

// One shared "energy" value (0 = tired, 1 = energised) drives BOTH halves of the
// panel, so the stickman's rep speed is literally tied to the orb's position.
export const energyAt = (t: number) => easeInOut(clamp01((t - 0.5) / 3.4));
const R_TIRED = 0.35; // reps / second
const R_FRESH = 1.5;

const line = (pts: V[]) =>
  pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
const pulse = (t: number, at: number) => (t >= at ? Math.exp(-(t - at) * 4.5) : 0);

const PW = 920; // panel inner size
const PH = 420;

/** Tired <-> Energy timeline: glowing orb pushed along by a green arrow. */
const TimelineInner: React.FC<{ f: number }> = ({ f }) => {
  const t = f / 30;
  const e = energyAt(t);
  const X0 = 48;
  const X1 = PW - 48;
  const CY = 88;
  // orb starts far enough in that the arrow behind it stays inside the panel
  const orbX = X0 + 176 + (X1 - X0 - 176 - 30) * e;
  const bob = Math.sin(f * 0.55) * 7;
  const arrowOpacity = 1 - clamp01((e - 0.95) / 0.05);
  const moving = clamp01(Math.abs(energyAt(t + 0.05) - energyAt(t - 0.05)) * 14);
  const tiredHit = pulse(t, 2.6); // "when you're tired"
  const energyHit = pulse(t, 3.4); // "...more energy"

  return (
    <svg width={PW} height={178} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <linearGradient id="tlFill" gradientUnits="userSpaceOnUse" x1={X0} y1={0} x2={X1} y2={0}>
          <stop offset="0" stopColor="#3b3b42" />
          <stop offset="1" stopColor="#ffffff" />
        </linearGradient>
        <linearGradient id="tlText" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#9a9aa3" />
        </linearGradient>
        <linearGradient id="arrowG" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0aa845" />
          <stop offset="1" stopColor={GREEN} />
        </linearGradient>
        <radialGradient id="orbG" cx="38%" cy="34%" r="70%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor="#d9d9df" />
          <stop offset="1" stopColor="#6c6c75" />
        </radialGradient>
        <filter id="tlGlow" x="-30%" y="-80%" width="160%" height="260%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <text
        x={X0}
        y={46}
        fontFamily={DISPLAY}
        fontWeight={700}
        fontSize={38}
        fill="url(#tlText)"
        opacity={0.5 + 0.5 * (1 - e) + tiredHit * 0.4}
        filter={tiredHit > 0.05 ? "url(#tlGlow)" : undefined}
      >
        TIRED
      </text>
      <text
        x={X1}
        y={46}
        textAnchor="end"
        fontFamily={DISPLAY}
        fontWeight={700}
        fontSize={38}
        fill="url(#tlText)"
        opacity={0.5 + 0.5 * e + energyHit * 0.4}
        filter={energyHit > 0.05 || e > 0.9 ? "url(#tlGlow)" : undefined}
      >
        ENERGY
      </text>

      <rect x={X0} y={CY - 10} width={X1 - X0} height={20} rx={10} fill="rgba(255,255,255,.10)" />
      <rect
        x={X0}
        y={CY - 10}
        width={Math.max(0, orbX - X0)}
        height={20}
        rx={10}
        fill="url(#tlFill)"
        filter="url(#tlGlow)"
      />
      {Array.from({ length: 17 }, (_, i) => (
        <line
          key={i}
          x1={X0 + ((X1 - X0) * i) / 16}
          x2={X0 + ((X1 - X0) * i) / 16}
          y1={CY + 22}
          y2={CY + (i % 4 === 0 ? 38 : 30)}
          stroke="#fff"
          strokeOpacity={0.3}
          strokeWidth={3}
          strokeLinecap="round"
        />
      ))}

      {[3, 2, 1].map((k) => (
        <circle key={k} cx={orbX - k * 24 * moving} cy={CY} r={26 - k * 3} fill="#fff" opacity={0.16 * moving} />
      ))}
      <g filter="url(#tlGlow)">
        <circle cx={orbX} cy={CY} r={27 + Math.sin(f * 0.3) * 1.3} fill="url(#orbG)" />
      </g>
      <circle cx={orbX} cy={CY} r={54 + e * 8} fill="none" stroke="#fff" strokeOpacity={0.12 + e * 0.18} strokeWidth={2} />

      <g opacity={arrowOpacity} transform={`translate(${orbX - 32 - 112 + bob} ${CY}) scale(0.95)`} filter="url(#tlGlow)">
        {[0, 1].map((i) => (
          <path
            key={i}
            d={`M${-24 - i * 24} -15l-13 15l13 15`}
            fill="none"
            stroke={GREEN}
            strokeWidth={6}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.55 - i * 0.2}
          />
        ))}
        <path d="M0 -14H74V-32L112 0L74 32V14H0z" fill="url(#arrowG)" stroke="#b6ffd0" strokeWidth={2.5} strokeLinejoin="round" />
      </g>

      <text x={X0} y={158} fontFamily={MONO} fontSize={20} letterSpacing={5} fill={C.ash}>
        THE GAP
      </text>
      <text x={X1} y={158} textAnchor="end" fontFamily={MONO} fontSize={20} letterSpacing={5} fill={C.ash}>
        {e < 0.98 ? "WIDENING" : "WIDENED"}
      </text>
    </svg>
  );
};

/** Stickman barbell curl. Tired = slow, shaky, sweaty. Energised = fast, crisp. */
const CurlInner: React.FC<{ f: number }> = ({ f }) => {
  const t = f / 30;
  const e = energyAt(t);
  const tired = 1 - e;

  // Rep phase = integral of rep rate, so speed-ups never "jump".
  let phase = 0;
  for (let i = 0; i < f; i++) {
    phase += ((R_TIRED + (R_FRESH - R_TIRED) * energyAt(i / 30)) / 30) * 2 * Math.PI;
  }
  const cyc = (1 - Math.cos(phase)) / 2; // 0 = bar down, 1 = top of curl
  const reps = Math.floor(phase / (2 * Math.PI));
  const rate = R_TIRED + (R_FRESH - R_TIRED) * e;
  const bars = Math.round(1 + 4 * e);

  const GROUND = 418;
  const hip: V = [250, 300];
  const shoulder: V = [250 + tired * 30, 172 + tired * 12];
  const head: V = [shoulder[0] + 10 + tired * 6, shoulder[1] - 46 + tired * 7];
  const shake = tired * 2.6 * Math.sin(f * 1.9) * (0.4 + cyc * 0.6);
  const elbow: V = [shoulder[0] + 14, shoulder[1] + 80];
  const thMax = ((95 + 48 * e) * Math.PI) / 180; // tired reps don't reach the top
  const th = thMax * cyc;
  const hand: V = [elbow[0] + 92 * Math.sin(th) + shake, elbow[1] + 92 * Math.cos(th) + shake];
  const stroke = "url(#cChrome)";

  return (
    <>
      {/* stickman (cropped view of a 636x466 drawing) */}
      <svg
        width={232}
        height={256}
        viewBox="130 84 310 342"
        style={{ position: "absolute", left: 48, top: 0, overflow: "visible" }}
      >
        <defs>
          <linearGradient id="cChrome" gradientUnits="userSpaceOnUse" x1="0" y1="90" x2="0" y2="420">
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.6" stopColor="#d3d3da" />
            <stop offset="1" stopColor="#8a8a93" />
          </linearGradient>
          <linearGradient id="cFloor" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.8" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="cPlate" cx="40%" cy="35%" r="75%">
            <stop offset="0" stopColor="#5b5b63" />
            <stop offset="1" stopColor="#0d0d0f" />
          </radialGradient>
          <filter id="cg" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation={3 + e * 5} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect x={130} y={GROUND + 2} width={310} height={4} fill="url(#cFloor)" filter="url(#cg)" />

        <g filter="url(#cg)" stroke={stroke} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d={line([hip, [232, GROUND]])} opacity={0.7} />
          <path d={line([hip, [276, GROUND]])} />
          <path d={line([hip, shoulder])} />
          <path d={line([[shoulder[0], shoulder[1] - 4], [shoulder[0] + 8, shoulder[1] - 22], [head[0], head[1] + 22]])} />
          <path d={line([shoulder, [shoulder[0] - 8, shoulder[1] + 78], [shoulder[0] - 6, shoulder[1] + 150]])} opacity={0.55} />
          <path d={line([shoulder, elbow, hand])} />
          <circle cx={head[0]} cy={head[1]} r={30} fill="#0a0a0c" />
        </g>

        <g filter="url(#cg)">
          <circle cx={hand[0]} cy={hand[1]} r={33} fill="url(#cPlate)" stroke={stroke} strokeWidth={6} />
          <circle cx={hand[0]} cy={hand[1]} r={19} fill="none" stroke="rgba(255,255,255,.35)" strokeWidth={2} />
          <circle cx={hand[0]} cy={hand[1]} r={7} fill="#fff" />
        </g>

        <g stroke="#fff" strokeWidth={4.5} strokeLinecap="round" fill="none">
          {e < 0.55 ? (
            <>
              <path d={`M${head[0] - 17} ${head[1] - 4}l11 5`} />
              <path d={`M${head[0] + 3} ${head[1] + 1}l11 -5`} />
              <ellipse
                cx={head[0] + 2}
                cy={head[1] + 15}
                rx={5 + 2.5 * Math.abs(Math.sin(f * 0.35))}
                ry={4 + 3.5 * Math.abs(Math.sin(f * 0.35))}
                fill="#fff"
                stroke="none"
              />
            </>
          ) : (
            <>
              <path d={`M${head[0] - 18} ${head[1] - 9}l12 6`} />
              <path d={`M${head[0] + 2} ${head[1] - 3}l12 -6`} />
              <path d={`M${head[0] - 8} ${head[1] + 14}q10 8 20 0`} />
            </>
          )}
        </g>

        {[0, 1, 2, 3].map((i) => {
          const k = ((f * 2.4 + i * 19) % 56) / 56;
          const vis = clamp01(tired * 4.4 - i * 0.9);
          const side = i % 2 ? -1 : 1;
          return (
            <path
              key={i}
              d={`M${head[0] + side * (36 + i * 4)} ${head[1] - 12 + k * 62}q6 10 0 15q-6 -5 0 -15z`}
              fill="#fff"
              opacity={(1 - k) * 0.9 * vis}
            />
          );
        })}

        {e > 0.45 &&
          [0, 1, 2].map((i) => (
            <path
              key={i}
              d={`M${hand[0] - 56 - i * 14} ${hand[1] + 38 - i * 38}h-${26 + e * 22}`}
              stroke="#fff"
              strokeWidth={4}
              strokeLinecap="round"
              opacity={(e - 0.45) * 1.4 * (0.4 + 0.6 * Math.abs(Math.sin(f * 0.6 + i)))}
            />
          ))}
      </svg>

      {/* HUD: reps + tempo */}
      <div style={{ position: "absolute", left: 330, top: 14 }}>
        <div style={{ fontFamily: MONO, fontSize: 24, letterSpacing: 7, color: C.ash }}>REPS</div>
        <div style={{ marginTop: 10 }}>
          <Metal size={118}>{String(reps).padStart(2, "0")}</Metal>
        </div>
      </div>
      <div style={{ position: "absolute", left: 600, top: 14 }}>
        <div style={{ fontFamily: MONO, fontSize: 24, letterSpacing: 7, color: C.ash }}>TEMPO</div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 10, marginTop: 16, height: 84 }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              style={{
                width: 26,
                height: 26 + i * 15,
                borderRadius: 6,
                background: i < bars ? "linear-gradient(180deg,#fff,#a9a9b2)" : "rgba(255,255,255,.12)",
                boxShadow: i < bars ? "0 0 14px rgba(255,255,255,.55)" : "none",
              }}
            />
          ))}
        </div>
        <div style={{ marginTop: 12, fontFamily: MONO, fontSize: 24, color: C.mist }}>{rate.toFixed(1)} reps/s</div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 330,
          top: 196,
          padding: "9px 20px",
          borderRadius: 999,
          border: "1.5px solid rgba(255,255,255,.35)",
          background: "rgba(255,255,255,.07)",
          fontFamily: MONO,
          fontSize: 22,
          letterSpacing: 4,
          color: C.mist,
        }}
      >
        {e < 0.5 ? "SLOW + SHAKY" : "FAST + CLEAN"}
      </div>
    </>
  );
};

/** One compact panel above the head: timeline on top, curling stickman below. */
export const EnergyPanel: React.FC<{ dur: number }> = ({ dur }) => {
  const p = usePop(dur);
  return (
    <div style={{ opacity: p.opacity, transform: p.transform, filter: p.filter }}>
      <Frame w={PW + 4} h={PH + 4} radius={36} shine={(p.frame - 8) / 22}>
        <TimelineInner f={p.frame} />
        <div style={{ position: "absolute", left: 40, right: 40, top: 176, height: 2, background: "rgba(255,255,255,.14)" }} />
        <div style={{ position: "absolute", left: 0, top: 162, width: PW, height: 256 }}>
          <CurlInner f={p.frame} />
        </div>
      </Frame>
    </div>
  );
};
