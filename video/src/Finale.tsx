import React from "react";
import { useCurrentFrame } from "remotion";
import { DISPLAY, MONO } from "./fonts";
import { Panel, Pill, RED } from "./Panel";
import { C, Metal, clamp01, easeInOut, easeOut } from "./theme";

type V = [number, number];
const line = (pts: V[]) =>
  pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

/* ------------------------------------------------------------------ */
/*  Training-aggression graph: without vs with Tongkat Ali             */
/* ------------------------------------------------------------------ */
export const AggressionGraph: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const X0 = 100;
  const X1 = 870;
  const Y0 = 120;
  const Y1 = 322;
  const prog = easeInOut((t - 0.3) / 2.6);
  const base = (x: number) => 0.55 - 0.4 * Math.pow(x, 1.1);
  const boost = (x: number) =>
    0.55 + 0.4 * easeInOut(clamp01((x - 0.1) / 0.3)) + 0.025 * Math.sin(x * 20) * clamp01((x - 0.4) / 0.2);
  const px = (x: number) => X0 + (X1 - X0) * x;
  const py = (v: number) => Y1 - v * (Y1 - Y0 - 8);

  const N = 140;
  const xs: number[] = [];
  for (let i = 0; i <= N; i++) {
    const x = (i / N) * prog;
    xs.push(x);
  }
  const bPts: V[] = xs.map((x) => [px(x), py(boost(x))]);
  const aPts: V[] = xs.map((x) => [px(x), py(base(x))]);
  const area = line([...bPts, ...[...aPts].reverse()]) + "Z";
  const tipB = bPts[bPts.length - 1];
  const tipA = aPts[aPts.length - 1];
  const kickX = 0.14;
  const showKick = prog >= kickX;
  const aggroHit = t >= 1.3 ? Math.exp(-(t - 1.3) * 3.5) : 0; // "training aggression"
  const pulse = 0.5 + 0.5 * Math.sin(f * 0.35);

  return (
    <Panel dur={dur} h={384}>
      <svg width={920} height={384} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <linearGradient id="gArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.38" />
            <stop offset="1" stopColor="#fff" stopOpacity="0.03" />
          </linearGradient>
          <filter id="gg" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* axes + grid */}
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={X0} x2={X1} y1={Y0 + ((Y1 - Y0) * i) / 3} y2={Y0 + ((Y1 - Y0) * i) / 3} stroke="#fff" strokeOpacity={0.1} strokeWidth={2} strokeDasharray="4 10" />
        ))}
        <path d={`M${X0} ${Y0 - 10}V${Y1}H${X1 + 10}`} stroke="#fff" strokeOpacity={0.5} strokeWidth={3} fill="none" strokeLinecap="round" />
        <text x={X0 - 14} y={Y0 + 8} textAnchor="end" fontFamily={MONO} fontSize={18} letterSpacing={3} fill={C.ash}>
          HIGH
        </text>
        <text x={X0 - 14} y={Y1} textAnchor="end" fontFamily={MONO} fontSize={18} letterSpacing={3} fill={C.ash}>
          LOW
        </text>
        <text x={X0} y={Y1 + 32} fontFamily={MONO} fontSize={18} letterSpacing={4} fill={C.ash}>
          START
        </text>
        <text x={X1} y={Y1 + 32} textAnchor="end" fontFamily={MONO} fontSize={18} letterSpacing={4} fill={C.ash}>
          LAST SET
        </text>

        {prog > 0.01 && (
          <>
            <path d={area} fill="url(#gArea)" opacity={clamp01((prog - 0.12) / 0.3)} />
            {/* without: fades out */}
            <path d={line(aPts)} stroke={C.ash} strokeWidth={5} strokeDasharray="3 12" strokeLinecap="round" fill="none" />
            {/* with Tongkat Ali */}
            <path d={line(bPts)} stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#gg)" />
            <circle cx={tipB[0]} cy={tipB[1]} r={11 + pulse * 3} fill="#fff" filter="url(#gg)" />
            <circle cx={tipA[0]} cy={tipA[1]} r={7} fill={C.ash} />
          </>
        )}

        {/* the moment 300 mg kicks in */}
        {showKick && (
          <g opacity={clamp01((prog - kickX) / 0.05)}>
            <line x1={px(kickX)} x2={px(kickX)} y1={Y0 - 8} y2={Y1} stroke="#fff" strokeOpacity={0.5} strokeWidth={2.5} strokeDasharray="6 8" />
            <circle cx={px(kickX)} cy={py(boost(kickX))} r={9} fill="#fff" filter="url(#gg)" />
            <text x={px(kickX) + 14} y={Y0 + 6} fontFamily={MONO} fontSize={20} letterSpacing={3} fill="#fff">
              300 MG
            </text>
          </g>
        )}

        {/* boost callout between the lines */}
        {prog > 0.55 && (
          <g opacity={clamp01((prog - 0.55) / 0.15)}>
            {[0, 1, 2].map((i) => (
              <path
                key={i}
                d={`M${px(0.66) - 18 + i * 18} ${py(0.5) + 16 - ((f * 0.8 + i * 9) % 26)}l9 -12l9 12`}
                stroke="#fff"
                strokeWidth={5}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                opacity={0.9 - i * 0.22}
              />
            ))}
          </g>
        )}
        {prog > 0.92 && (
          <>
            <text x={X1 - 6} y={tipB[1] - 22} textAnchor="end" fontFamily={MONO} fontSize={20} letterSpacing={3} fill="#fff" opacity={clamp01((prog - 0.92) / 0.08)}>
              WITH TONGKAT ALI
            </text>
            <text x={X1 - 6} y={tipA[1] - 18} textAnchor="end" fontFamily={MONO} fontSize={20} letterSpacing={3} fill={C.mist} opacity={clamp01((prog - 0.92) / 0.08)}>
              WITHOUT
            </text>
          </>
        )}
      </svg>

      <div style={{ position: "absolute", left: 36, top: 24 }}>
        <Metal size={34} glowR={1 + aggroHit * 2}>
          TRAINING AGGRESSION
        </Metal>
      </div>
    </Panel>
  );
};

/* ------------------------------------------------------------------ */
/*  12 reps vs 15: the 3 you missed                                    */
/* ------------------------------------------------------------------ */
const CurlSvg: React.FC<{
  f: number;
  cyc: number;
  tired: number;
  ghostCyc: number | null;
}> = ({ f, cyc, tired, ghostCyc }) => {
  const GROUND = 418;
  const hip: V = [250, 300];
  const shoulder: V = [250 + tired * 30, 172 + tired * 12];
  const head: V = [shoulder[0] + 10 + tired * 6, shoulder[1] - 46 + tired * 7];
  const elbow: V = [shoulder[0] + 14, shoulder[1] + 80];
  const arm = (c: number, e: number): V => {
    const th = (((95 + 48 * e) * Math.PI) / 180) * c;
    return [elbow[0] + 92 * Math.sin(th), elbow[1] + 92 * Math.cos(th)];
  };
  const hand = arm(cyc, 1 - tired);
  const gHand = ghostCyc === null ? null : arm(ghostCyc, 1);
  const stroke = "url(#fChrome)";

  return (
    <svg width={232} height={256} viewBox="130 84 310 342" style={{ position: "absolute", left: 48, top: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id="fChrome" gradientUnits="userSpaceOnUse" x1="0" y1="90" x2="0" y2="420">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.6" stopColor="#d3d3da" />
          <stop offset="1" stopColor="#8a8a93" />
        </linearGradient>
        <radialGradient id="fPlate" cx="40%" cy="35%" r="75%">
          <stop offset="0" stopColor="#5b5b63" />
          <stop offset="1" stopColor="#0d0d0f" />
        </radialGradient>
        <filter id="fg" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <rect x={130} y={GROUND + 2} width={310} height={4} fill="#fff" opacity={0.5} filter="url(#fg)" />
      <g filter="url(#fg)" stroke={stroke} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d={line([hip, [232, GROUND]])} opacity={0.7} />
        <path d={line([hip, [276, GROUND]])} />
        <path d={line([hip, shoulder])} />
        <path d={line([[shoulder[0], shoulder[1] - 4], [shoulder[0] + 8, shoulder[1] - 22], [head[0], head[1] + 22]])} />
        <path d={line([shoulder, [shoulder[0] - 8, shoulder[1] + 78], [shoulder[0] - 6, shoulder[1] + 150]])} opacity={0.55} />
        <path d={line([shoulder, elbow, hand])} />
        <circle cx={head[0]} cy={head[1]} r={30} fill="#0a0a0c" />
      </g>
      <g filter="url(#fg)">
        <circle cx={hand[0]} cy={hand[1]} r={33} fill="url(#fPlate)" stroke={stroke} strokeWidth={6} />
        <circle cx={hand[0]} cy={hand[1]} r={7} fill="#fff" />
      </g>

      {/* the rep he didn't do: dashed ghost arm + plate */}
      {gHand && (
        <g opacity={0.8} stroke="#ff9a9a" strokeWidth={8} strokeLinecap="round" strokeDasharray="2 14" fill="none" filter="url(#fg)">
          <path d={line([shoulder, elbow, gHand])} />
          <circle cx={gHand[0]} cy={gHand[1]} r={33} strokeDasharray="8 9" strokeWidth={6} />
        </g>
      )}

      <g stroke="#fff" strokeWidth={4.5} strokeLinecap="round" fill="none">
        {tired > 0.5 ? (
          <>
            <path d={`M${head[0] - 17} ${head[1] - 4}l11 5`} />
            <path d={`M${head[0] + 3} ${head[1] + 1}l11 -5`} />
            <ellipse cx={head[0] + 2} cy={head[1] + 15} rx={5 + 2.5 * Math.abs(Math.sin(f * 0.35))} ry={4 + 3.5 * Math.abs(Math.sin(f * 0.35))} fill="#fff" stroke="none" />
          </>
        ) : (
          <>
            <path d={`M${head[0] - 18} ${head[1] - 9}l12 6`} />
            <path d={`M${head[0] + 2} ${head[1] - 3}l12 -6`} />
            <path d={`M${head[0] - 8} ${head[1] + 14}q10 8 20 0`} />
          </>
        )}
      </g>
      {[0, 1, 2].map((i) => {
        const k = ((f * 2.4 + i * 19) % 56) / 56;
        return (
          <path key={i} d={`M${head[0] + (i % 2 ? -1 : 1) * (36 + i * 4)} ${head[1] - 12 + k * 62}q6 10 0 15q-6 -5 0 -15z`} fill="#fff" opacity={(1 - k) * 0.9 * tired} />
        );
      })}
    </svg>
  );
};

export const RepsMissedPanel: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = f / 30;

  // "twelve reps" ticks up fast, "fifteen" appears, then 3 ghost reps
  const n = Math.min(12, Math.floor(12.999 * easeOut((t - 0.1) / 0.9)));
  const showTarget = t >= 1.1; // "should be doing fifteen"
  const ghostStart = 2.0; // "three extra reps"
  const ghostRate = 1.9;
  const ghostPhase = t > ghostStart ? (t - ghostStart) * ghostRate * Math.PI * 2 : 0;
  const ghostReps = Math.min(3, Math.floor(ghostPhase / (Math.PI * 2)));
  const ghostOn = t > ghostStart && ghostReps < 3 + 0.0 && t < ghostStart + 3 / ghostRate + 0.1;
  const gCyc = ghostOn ? (1 - Math.cos(ghostPhase)) / 2 : null;
  const reps13 = t >= ghostStart + 3 / ghostRate ? 3 : ghostReps;

  // real stickman: curls while the counter ticks, then he's done
  const curling = t < 1.0;
  const cyc = curling ? (1 - Math.cos(t * 2.4 * Math.PI * 2)) / 2 : 0;
  const tired = clamp01((t - 0.8) / 0.4);

  const growth = n / 15;
  const missedIn = clamp01((t - 2.9) / 0.3);

  const cw = 30;
  const gap = 9;
  const cx0 = 312;

  return (
    <Panel dur={dur} h={414}>
      <div style={{ position: "absolute", left: 0, top: 70, width: 300, height: 260 }}>
        <CurlSvg f={f} cyc={cyc} tired={tired} ghostCyc={gCyc} />
      </div>

      <div style={{ position: "absolute", left: 312, top: 18 }}>
        <div style={{ fontFamily: MONO, fontSize: 22, letterSpacing: 7, color: C.ash }}>REPS</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 16, marginTop: 8 }}>
          <Metal size={104}>{String(n).padStart(2, "0")}</Metal>
          {showTarget && (
            <span style={{ opacity: clamp01((t - 1.1) / 0.15) }}>
              <Metal size={50} style={{ opacity: 0.75 }}>
                / 15
              </Metal>
            </span>
          )}
        </div>
      </div>

      <div style={{ position: "absolute", right: 36, top: 24 }}>
        <Pill text={t < 1.1 ? "12 REPS" : t < 2.0 ? "SHOULD BE 15" : t < 2.9 ? "+3 EXTRA REPS" : "THE 3 YOU SKIPPED"} red={t >= 2.0} />
      </div>

      {/* rep cells */}
      <div style={{ position: "absolute", left: cx0, top: 196, display: "flex", gap }}>
        {Array.from({ length: 15 }, (_, i) => {
          const lit = i < n;
          const ghost = i >= 12;
          const done = ghost && i - 12 < reps13;
          const showGhost = ghost && showTarget;
          const flash = done ? Math.exp(-(t - (ghostStart + (i - 12 + 1) / ghostRate)) * 5) : 0;
          return (
            <div
              key={i}
              style={{
                width: cw,
                height: 46,
                borderRadius: 6,
                background: lit ? "linear-gradient(180deg,#fff,#a9a9b2)" : done ? "rgba(255,45,45,.35)" : "rgba(255,255,255,.08)",
                border: ghost ? `2.5px dashed ${showGhost ? (done || t > ghostStart ? RED : "rgba(255,255,255,.55)") : "transparent"}` : "none",
                opacity: ghost && !showGhost ? 0 : 1,
                boxShadow: lit ? "0 0 12px rgba(255,255,255,.55)" : done ? `0 0 ${12 + flash * 24}px ${RED}` : "none",
              }}
            />
          );
        })}
      </div>
      {t >= ghostStart && (
        <div style={{ position: "absolute", left: cx0 + 12 * (cw + gap) - 6, top: 250, width: 3 * (cw + gap) + 3 }}>
          <div style={{ height: 10, borderLeft: `3px solid ${RED}`, borderRight: `3px solid ${RED}`, borderBottom: `3px solid ${RED}`, opacity: clamp01((t - ghostStart) / 0.2) }} />
          <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 3, color: "#ff9a9a", marginTop: 6, textAlign: "center", opacity: clamp01((t - ghostStart) / 0.2) }}>
            +3 REPS
          </div>
        </div>
      )}

      {/* hypertrophy bar */}
      <div style={{ position: "absolute", left: cx0, top: 296 }}>
        <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 5, color: C.ash, marginBottom: 12 }}>MUSCLE GROWTH STIMULUS</div>
        <div style={{ position: "relative", width: 15 * cw + 14 * gap - 2, height: 26, borderRadius: 13, background: "rgba(255,255,255,.1)", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${growth * 100}%`, background: "linear-gradient(90deg,#4a4a52,#fff)", boxShadow: "0 0 16px rgba(255,255,255,.6)", borderRadius: 13 }} />
          <div
            style={{
              position: "absolute",
              right: 0,
              top: 0,
              bottom: 0,
              width: `${(3 / 15) * 100 * missedIn}%`,
              background: `repeating-linear-gradient(135deg,rgba(255,45,45,.9) 0 8px,rgba(255,45,45,.25) 8px 16px)`,
              boxShadow: `0 0 14px ${RED}`,
            }}
          />
        </div>
        <div style={{ position: "relative", height: 30, opacity: missedIn }}>
          <span style={{ position: "absolute", right: 0, top: 8, fontFamily: DISPLAY, fontWeight: 700, fontSize: 22, letterSpacing: 2, color: "#ff9a9a" }}>
            HYPERTROPHY MISSED
          </span>
        </div>
      </div>
    </Panel>
  );
};
