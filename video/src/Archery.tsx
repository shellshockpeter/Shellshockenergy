import React from "react";
import { useCurrentFrame } from "remotion";
import { DISPLAY, MONO } from "./fonts";
import { Panel, Pill, RED, Segs } from "./Panel";
import { C, clamp01, easeInOut, easeOut, rand } from "./theme";

type V = [number, number];
const line = (pts: V[]) =>
  pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
const ik = (a: V, b: V, l1: number, l2: number, dir: 1 | -1): V => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const d = Math.min(Math.max(Math.hypot(dx, dy), Math.abs(l1 - l2) + 1), l1 + l2 - 1);
  const ang = Math.atan2(dy, dx);
  const A = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const th = ang + dir * A;
  return [a[0] + l1 * Math.cos(th), a[1] + l1 * Math.sin(th)];
};
const rot = (p: V, c: V, a: number): V => {
  const dx = p[0] - c[0];
  const dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)];
};
const noise = (x: number) =>
  Math.sin(x) * 0.6 + Math.sin(x * 2.3 + 1.7) * 0.3 + Math.sin(x * 4.1 + 0.4) * 0.1;

// Stage geometry (drawn in a 0..~900 x 30..350 space, scaled into the panel)
const S: V = [148, 135]; // archer shoulder
const G: V = [316, 128]; // bow grip
const TC: V = [780, 128]; // target centre
const L = 130; // arrow length
const GROUND = 340;

const PH = 384;

/**
 * mode "hit":  nootropics kick in -> focus meter fills -> bullseye.
 * mode "miss": forgets set/rep -> wobbly, distracted -> arrow falls short -> gains drop.
 */
export const ArcheryPanel: React.FC<{ mode: "hit" | "miss"; dur: number }> = ({ mode, dur }) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const hit = mode === "hit";
  const T = hit ? { d0: 0.6, d1: 2.2, rel: 2.7 } : { d0: 1.0, d1: 2.9, rel: 3.0 };
  const FLIGHT = hit ? 0.22 : 0.3;
  const drawMax = hit ? 1 : 0.62;
  const draw = easeInOut((t - T.d0) / (T.d1 - T.d0)) * drawMax;
  const tau = t - T.rel;
  const released = tau >= 0;
  const drawEff = released ? Math.max(0, draw * (1 - tau / 0.07)) : draw;

  // aim: steady when focused, wandering when not
  const phiRel = -0.1;
  let phi: number;
  if (released) phi = hit ? 0 : phiRel;
  else if (hit) phi = 0.04 * Math.sin(t * 5) * (1 - clamp01((t - T.d1 + 0.5) / 0.5));
  else phi = 0.11 * noise(t * 6.5) * clamp01((t - 0.8) / 0.6);

  const N: V = [282 - 80 * drawEff, 128];
  const nockFull: V = [282 - 80 * drawMax, 128];
  const sway = hit ? 0 : Math.sin(t * 4) * 3 * clamp01((t - 0.8) / 0.6);

  // --- arrow in flight ---
  let tail: V = [0, 0];
  let ang = 0;
  let stuck = false;
  let tauLand = 0;
  if (released) {
    const t0 = rot(nockFull, S, phiRel);
    if (hit) {
      const k = clamp01(tau / FLIGHT);
      tail = [t0[0] + (642 - t0[0]) * k, 128];
      ang = 0;
      stuck = k >= 1;
      tauLand = FLIGHT;
    } else {
      const v = 640;
      const g = 1600;
      const a0 = phiRel;
      const at = (s: number): { p: V; a: number } => ({
        p: [t0[0] + v * Math.cos(a0) * s, t0[1] + v * Math.sin(a0) * s + 0.5 * g * s * s],
        a: Math.atan2(v * Math.sin(a0) + g * s, v * Math.cos(a0)),
      });
      tauLand = 1.2;
      for (let s = 0; s < 1.2; s += 1 / 240) {
        const { p, a } = at(s);
        if (p[1] + L * Math.sin(a) >= GROUND - 2) {
          tauLand = s;
          break;
        }
      }
      const cur = at(Math.min(tau, tauLand));
      tail = cur.p;
      ang = cur.a;
      stuck = tau >= tauLand;
    }
  }
  const tip: V = [tail[0] + L * Math.cos(ang), tail[1] + L * Math.sin(ang)];
  const ti = tau - tauLand; // seconds since impact
  const wob = stuck ? Math.exp(-ti * 8) * Math.cos(ti * 55) * 0.07 : 0;

  // --- HUD values ---
  const focusLit = hit
    ? Math.round(12 * easeOut((t - 0.2) / 2.3))
    : Math.round(9 - 8 * easeInOut((t - 1.3) / 1.5) * (t > 1.3 ? 1 : 0) + (t > 1.3 ? 0 : 0));
  const lostTrack = !hit && t > 1.6;
  const glitch = (n: number) => (Math.floor(t * 12) % 2 ? "?" : String(Math.floor(rand(Math.floor(t * 9) + n) * 9)));
  const gains = !hit ? 1 - easeInOut((t - 3.9) / 1.3) * 0.92 : 1;
  const showGains = !hit && t >= 3.8;

  const stroke = "url(#aChrome)";
  const bowOk = !hit && t > 1.2 ? 0 : 0;
  void bowOk;
  const head: V = [150, 88];

  return (
    <Panel dur={dur} h={PH}>
      <svg width={920} height={PH} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <linearGradient id="aChrome" gradientUnits="userSpaceOnUse" x1="0" y1="40" x2="0" y2="345">
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.6" stopColor="#d3d3da" />
            <stop offset="1" stopColor="#8a8a93" />
          </linearGradient>
          <linearGradient id="aFloor" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.8" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <filter id="ag" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g transform="translate(40 78) scale(0.92) translate(0 -30)">
          <rect x={20} y={GROUND + 2} width={900} height={4} fill="url(#aFloor)" filter="url(#ag)" />

          {/* target */}
          <g opacity={!hit && ti > 0 ? 0.7 : 1}>
            <path d={`M${TC[0]} ${TC[1] + 70}V${GROUND}M${TC[0]} ${TC[1] + 100}L${TC[0] - 50} ${GROUND}M${TC[0]} ${TC[1] + 100}L${TC[0] + 50} ${GROUND}`} stroke={C.mist} strokeWidth={8} strokeLinecap="round" fill="none" />
            <g filter="url(#ag)">
              {[78, 58, 40, 22, 9].map((r, i) => (
                <ellipse
                  key={r}
                  cx={TC[0]}
                  cy={TC[1]}
                  rx={r * 0.42}
                  ry={r}
                  fill={i % 2 ? "#26262b" : "#ececf1"}
                  stroke="#fff"
                  strokeWidth={2}
                />
              ))}
              <ellipse cx={TC[0]} cy={TC[1]} rx={4} ry={9} fill="#fff" />
            </g>
          </g>

          {/* reticle */}
          {!released && t > T.d0 - 0.2 && (() => {
            const jx = hit ? 0 : noise(t * 9) * 46;
            const jy = hit ? 0 : noise(t * 7 + 3) * 40;
            const r = hit ? 74 - 44 * easeInOut((t - T.d0) / (T.d1 - T.d0)) : 62 + 12 * Math.sin(t * 8);
            const locked = hit && t > T.d1;
            const op = hit ? 0.9 : 0.35 + 0.5 * Math.abs(Math.sin(t * 13));
            return (
              <g transform={`translate(${TC[0] + jx} ${TC[1] + jy})`} opacity={op} stroke={locked ? "#fff" : C.mist} strokeWidth={locked ? 4 : 3} fill="none" filter="url(#ag)">
                <circle r={r} />
                <path d={`M${-r - 16} 0H${-r + 14}M${r - 14} 0H${r + 16}M0 ${-r - 16}V${-r + 14}M0 ${r - 14}V${r + 16}`} />
              </g>
            );
          })()}

          {/* archer body */}
          <g transform={`translate(${sway} 0)`}>
            <g filter="url(#ag)" stroke={stroke} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none">
              <path d={line([[140, 240], [108, GROUND]])} opacity={0.7} />
              <path d={line([[140, 240], [176, GROUND]])} />
              <path d={line([[140, 240], S])} />
              <path d={line([S, [150, 112]])} />

              {/* bow + arms + nocked arrow rotate together about the shoulder */}
              <g transform={`rotate(${(phi * 180) / Math.PI} ${S[0]} ${S[1]})`}>
                <path d={line([S, [232, 131], G])} />
                <path d={`M282 52Q352 128 282 204`} />
                <path d={line([S, ik(S, N, 70, 70, 1), N])} />
              </g>
              <circle cx={head[0]} cy={head[1]} r={28} fill="#0a0a0c" />
            </g>

            <g transform={`rotate(${(phi * 180) / Math.PI} ${S[0]} ${S[1]})`}>
              {/* string */}
              <path d={line([[282, 52], N, [282, 204]])} stroke="#fff" strokeWidth={3} fill="none" />
              {/* nocked arrow */}
              {!released && (
                <g>
                  <path d={line([N, [N[0] + L, N[1]]])} stroke="#fff" strokeWidth={5} strokeLinecap="round" />
                  <path d={`M${N[0] + L} ${N[1] - 9}L${N[0] + L + 20} ${N[1]}L${N[0] + L} ${N[1] + 9}z`} fill="#fff" />
                  <path d={`M${N[0]} ${N[1]}l-12 -9M${N[0]} ${N[1]}l-12 9M${N[0] + 12} ${N[1]}l-12 -9M${N[0] + 12} ${N[1]}l-12 9`} stroke="#fff" strokeWidth={3} strokeLinecap="round" />
                </g>
              )}
            </g>

            {/* face */}
            <g stroke="#fff" strokeWidth={4.5} strokeLinecap="round" fill="none">
              {hit ? (
                <>
                  <path d={`M${head[0] - 6} ${head[1] - 8}l12 5`} />
                  <path d={`M${head[0] + 10} ${head[1] - 5}l12 -3`} />
                  <path d={`M${head[0] + 4} ${head[1] + 14}h14`} />
                </>
              ) : (
                <>
                  <circle cx={head[0] - 4 + Math.sin(t * 5) * 6} cy={head[1] - 4} r={3.5} fill="#fff" stroke="none" />
                  <circle cx={head[0] + 14 + Math.sin(t * 5) * 6} cy={head[1] - 4} r={3.5} fill="#fff" stroke="none" />
                  <path d={`M${head[0] - 2} ${head[1] + 14}q8 ${6 * Math.sin(t * 7)} 16 0`} />
                </>
              )}
            </g>

            {/* '?' bubbles when he's lost the plot */}
            {lostTrack &&
              [0, 1, 2].map((i) => {
                const a = t * 2.2 + (i * Math.PI * 2) / 3;
                const x = head[0] + Math.cos(a) * 56;
                const y = head[1] - 8 + Math.sin(a) * 20;
                return (
                  <text key={i} x={x} y={y} fontFamily={DISPLAY} fontWeight={700} fontSize={34} fill="#fff" opacity={0.9 * clamp01((t - 1.6) / 0.3) * (released ? clamp01(1 - tau * 3) : 1)} textAnchor="middle" stroke="#050506" strokeWidth={6} paintOrder="stroke">
                    ?
                  </text>
                );
              })}
          </g>

          {/* arrow in flight / stuck */}
          {released && (
            <g transform={stuck ? `rotate(${(wob * 180) / Math.PI} ${tip[0]} ${tip[1]})` : undefined} filter="url(#ag)">
              <path d={line([tail, tip])} stroke="#fff" strokeWidth={5} strokeLinecap="round" />
              <path
                d={`M${tip[0]} ${tip[1]}l${-20 * Math.cos(ang) - 9 * Math.sin(ang)} ${-20 * Math.sin(ang) + 9 * Math.cos(ang)}M${tip[0]} ${tip[1]}l${-20 * Math.cos(ang) + 9 * Math.sin(ang)} ${-20 * Math.sin(ang) - 9 * Math.cos(ang)}`}
                stroke="#fff"
                strokeWidth={5}
                strokeLinecap="round"
              />
              {[0, 16].map((o) => {
                const vx = tail[0] + o * Math.cos(ang) + 14 * Math.cos(ang);
                const vy = tail[1] + o * Math.sin(ang) + 14 * Math.sin(ang);
                return (
                  <path
                    key={o}
                    d={`M${vx} ${vy}l${-14 * Math.cos(ang) - 10 * Math.sin(ang)} ${-14 * Math.sin(ang) + 10 * Math.cos(ang)}M${vx} ${vy}l${-14 * Math.cos(ang) + 10 * Math.sin(ang)} ${-14 * Math.sin(ang) - 10 * Math.cos(ang)}`}
                    stroke="#fff"
                    strokeWidth={3.5}
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
          )}

          {/* bullseye impact */}
          {hit && stuck && ti >= 0 && (
            <g>
              <circle cx={TC[0]} cy={TC[1]} r={10 + 130 * easeOut(ti / 0.5)} fill="none" stroke="#fff" strokeWidth={5 * (1 - clamp01(ti / 0.5))} opacity={1 - clamp01(ti / 0.5)} />
              {Array.from({ length: 10 }, (_, i) => {
                const a = (i / 10) * Math.PI * 2;
                const r0 = 20 + 60 * easeOut(ti / 0.4);
                return (
                  <line key={i} x1={TC[0] + Math.cos(a) * r0} y1={TC[1] + Math.sin(a) * r0 * 1.4} x2={TC[0] + Math.cos(a) * (r0 + 22)} y2={TC[1] + Math.sin(a) * (r0 + 22) * 1.4} stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={1 - clamp01(ti / 0.4)} />
                );
              })}
              <text x={TC[0] - 70} textAnchor="end" y={TC[1] + 112 - 18 * easeOut(ti / 0.7)} fontFamily={DISPLAY} fontWeight={700} fontSize={46} fill="#fff" opacity={clamp01(ti / 0.1) * (1 - clamp01((ti - 0.9) / 0.4))} stroke="#050506" strokeWidth={8} paintOrder="stroke">
                BULLSEYE
              </text>
            </g>
          )}

          {/* miss */}
          {!hit && stuck && ti >= 0 && (
            <g transform={`translate(${tip[0] - 150} ${GROUND - 120 - 8 * Math.exp(-ti * 6) * Math.sin(ti * 40)}) scale(${1 + 0.4 * Math.exp(-ti * 9)})`} opacity={clamp01(ti / 0.08)}>
              <text fontFamily={DISPLAY} fontWeight={700} fontSize={64} fill={RED} stroke="#050506" strokeWidth={10} paintOrder="stroke" filter="url(#ag)">
                MISS
              </text>
            </g>
          )}
        </g>
      </svg>

      {/* HUD */}
      <div style={{ position: "absolute", left: 36, top: 20 }}>
        <div style={{ fontFamily: MONO, fontSize: 22, letterSpacing: 6, color: C.ash, marginBottom: 12 }}>FOCUS</div>
        <Segs n={12} lit={Math.max(0, focusLit)} w={240} red={!hit && t > 2.2} />
      </div>
      <div style={{ position: "absolute", left: 340, top: 22, width: 280 }}>
        {showGains ? (
          <>
            <div style={{ fontFamily: MONO, fontSize: 22, letterSpacing: 6, color: "#ff9a9a", marginBottom: 12 }}>GAINS</div>
            <Segs n={12} lit={Math.round(12 * gains)} w={280} red />
          </>
        ) : (
          <>
            <div style={{ fontFamily: MONO, fontSize: 22, letterSpacing: 6, color: C.ash, marginBottom: 8 }}>SET · REP</div>
            <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 34, color: lostTrack ? "#ff9a9a" : C.mist }}>
              {lostTrack ? `${glitch(1)} · ${glitch(2)}${glitch(3)}` : "3 · 08"}
            </div>
          </>
        )}
      </div>
      <div style={{ position: "absolute", right: 36, top: 22 }}>
        <Pill
          text={hit ? "LOCKED IN" : showGains ? "GAINS KILLED" : lostTrack ? "LOST TRACK" : "LOCKED IN"}
          red={!hit && (lostTrack || showGains)}
        />
      </div>
    </Panel>
  );
};
