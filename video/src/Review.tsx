import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig, spring } from "remotion";
import { DISPLAY, MONO } from "./fonts";
import { Metal, C, clamp01, easeInOut, easeOut } from "./theme";
import { Panel, Pill } from "./Panel";
import { Frame, usePop } from "./StatCard";
import TM from "./reviewTimings.json";

export const REVIEW_TIMINGS = TM;
const sec = (x: number) => Math.round(x * 30);
const GOLD = "#ffc81f";
const GREEN = "#2dff6e";
const ORANGE = "#ff8a1f";

type P = [number, number];
type Pose = {
  head: P; neck: P; hip: P;
  lE: P; lH: P; rE: P; rH: P;
  lK: P; lF: P; rK: P; rF: P;
};

const IDLE: Pose = {
  head: [0, -335], neck: [0, -285], hip: [0, -170],
  lE: [-55, -230], lH: [-72, -172], rE: [55, -232], rH: [78, -190],
  lK: [-35, -85], lF: [-52, 0], rK: [38, -85], rF: [52, 0],
};
const DRINK: Pose = {
  head: [-8, -341], neck: [0, -285], hip: [0, -170],
  lE: [-68, -232], lH: [-38, -180], rE: [72, -270], rH: [64, -322],
  lK: [-35, -85], lF: [-52, 0], rK: [38, -85], rF: [52, 0],
};
const POWER: Pose = {
  head: [0, -312], neck: [0, -262], hip: [0, -148],
  lE: [-88, -240], lH: [-112, -312], rE: [88, -240], rH: [112, -312],
  lK: [-78, -88], lF: [-100, 0], rK: [78, -88], rF: [100, 0],
};

const mix = (a: Pose, b: Pose, k: number): Pose => {
  const out = {} as Pose;
  (Object.keys(a) as (keyof Pose)[]).forEach((key) => {
    out[key] = [a[key][0] + (b[key][0] - a[key][0]) * k, a[key][1] + (b[key][1] - a[key][1]) * k];
  });
  return out;
};

const poseAt = (t: number): Pose => {
  if (t < 0.6) return IDLE;
  if (t < 1.2) return mix(IDLE, DRINK, easeInOut((t - 0.6) / 0.6));
  if (t < 2.0) return DRINK;
  return mix(DRINK, POWER, easeInOut((t - 2.0) / 0.45));
};

/** 0..1 aura strength over the intro. */
const powerAt = (t: number) => (t < 1.9 ? 0 : easeInOut(clamp01((t - 1.9) / 1.55)));

const powerLevel = (t: number) => {
  if (t < 0.8) return Math.round(5 + t * 20);
  if (t < 2.0) return Math.round(21 + (t - 0.8) * 80);
  const k = easeInOut(clamp01((t - 2.0) / 1.45));
  return Math.round(120 * Math.pow(9001 / 120, k));
};

const line = (pts: P[]) => "M" + pts.map((p) => p.join(" ")).join("L");

const Limb: React.FC<{ pts: P[]; color?: string; w: number }> = ({ pts, color = "#0a0a0a", w }) => (
  <>
    <path d={line(pts)} stroke="rgba(255,255,255,.9)" strokeWidth={w + 9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d={line(pts)} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </>
);

const Aura: React.FC<{ pw: number; f: number }> = ({ pw, f }) => {
  if (pw <= 0.01) return null;
  const N = 12;
  const mk = (rx: number, ry: number, amp: number, seed: number) => {
    const pts: P[] = [];
    for (let i = 0; i < N * 2; i++) {
      const a = (i / (N * 2)) * Math.PI * 2;
      const tip = i % 2 === 0;
      const wob = 1 + 0.16 * Math.sin(i * 7.3 + f * 0.9 + seed) + 0.1 * Math.sin(i * 3.1 - f * 1.3);
      const r = tip ? 1 + amp * wob : 0.78;
      const sy = Math.sin(a);
      pts.push([Math.cos(a) * rx * r, -170 + sy * ry * r * (sy < 0 ? 1.25 : 0.9)]);
    }
    return "M" + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L") + "Z";
  };
  const s = 0.55 + 0.5 * pw;
  const streaks = Array.from({ length: 16 }, (_, i) => {
    const x = (((i * 53) % 320) - 160) * (0.7 + 0.3 * pw);
    const ph = ((f * (4 + (i % 4)) + i * 41) % 260) / 260;
    return { x, y1: -20 - ph * 420, y2: -20 - ph * 420 - 50 - (i % 3) * 25, o: (1 - ph) * pw };
  });
  const bolts = pw > 0.55 ? [0, 1, 2].map((b) => {
    const seed = Math.floor(f / 2) * 7 + b * 31;
    const side = b % 2 ? 1 : -1;
    let x = side * 70, y = -330 + b * 60;
    const pts: P[] = [[x, y]];
    for (let j = 0; j < 5; j++) {
      x += side * (10 + ((seed * (j + 3)) % 24));
      y += 20 + ((seed * (j + 5)) % 30) * (j % 2 ? -0.4 : 1);
      pts.push([x, y]);
    }
    return pts;
  }) : [];
  return (
    <g>
      <g transform={`scale(${s}) `} style={{ transformOrigin: "0px -170px" }} filter="url(#aBlur)">
        <path d={mk(190, 250, 0.35, 0)} fill="url(#aOuter)" opacity={0.5 * pw + 0.1} />
        <path d={mk(150, 215, 0.3, 2)} fill="url(#aMid)" opacity={0.7 * pw + 0.1} />
        <path d={mk(105, 185, 0.25, 5)} fill="url(#aIn)" opacity={0.85 * pw} />
      </g>
      {streaks.map((st, i) => (
        <line key={i} x1={st.x} x2={st.x} y1={st.y1} y2={st.y2} stroke="#fff2a8" strokeWidth={4} strokeLinecap="round" opacity={st.o * 0.9} />
      ))}
      {bolts.map((b, i) => (
        <path key={i} d={line(b)} stroke="#fffbe0" strokeWidth={4} fill="none" strokeLinejoin="round" />
      ))}
    </g>
  );
};

const Ground: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const pw = powerAt(t);
  const crack = clamp01((t - 2.0) / 0.6);
  return (
    <g>
      <ellipse cx={0} cy={4} rx={150} ry={14} fill="rgba(0,0,0,.45)" />
      {crack > 0 && (
        <g stroke="#0a0a0a" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={crack}>
          <path d={line([[-60, 6], [-120 * crack, 14], [-150 * crack, 6], [-210 * crack, 18]])} />
          <path d={line([[60, 6], [125 * crack, 16], [160 * crack, 8], [220 * crack, 20]])} />
          <path d={line([[0, 10], [-20 * crack, 24], [12 * crack, 34]])} />
        </g>
      )}
      {pw > 0.2 &&
        [0, 1, 2].map((i) => {
          const ph = ((f * 0.03 + i / 3) % 1);
          return <ellipse key={i} cx={0} cy={6} rx={60 + ph * 300} ry={8 + ph * 40} fill="none" stroke="#fff3b0" strokeWidth={4 * (1 - ph)} opacity={(1 - ph) * pw} />;
        })}
      {pw > 0.15 &&
        Array.from({ length: 9 }, (_, i) => {
          const ph = ((f * 0.012 * (1 + (i % 3) * 0.4) + i * 0.17) % 1);
          const x = ((i * 67) % 300) - 150;
          return <rect key={i} x={x} y={-ph * 360} width={10 + (i % 3) * 6} height={10 + (i % 2) * 6} fill="#0a0a0a" stroke="#fff" strokeWidth={2} transform={`rotate(${f * 4 + i * 40} ${x} ${-ph * 360})`} opacity={(1 - ph) * pw} />;
        })}
    </g>
  );
};

const Shaker: React.FC<{ at: P; rot: number; level: number }> = ({ at, rot, level }) => (
  <g transform={`translate(${at[0]} ${at[1]}) rotate(${rot})`}>
    <rect x={-20} y={-72} width={40} height={74} rx={9} fill="#101012" stroke="#fff" strokeWidth={3} />
    <rect x={-17} y={-2 - 66 * level} width={34} height={66 * level} rx={6} fill={ORANGE} opacity={0.95} />
    <rect x={-17} y={-70} width={34} height={68} rx={7} fill="none" stroke="rgba(255,255,255,.7)" strokeWidth={2} />
    <rect x={-23} y={-86} width={46} height={16} rx={6} fill="#fff" stroke="#0a0a0a" strokeWidth={3} />
    <text x={0} y={-24} fontFamily={MONO} fontSize={11} fill="#fff" textAnchor="middle" fontWeight={700}>SS</text>
  </g>
);

const Hair: React.FC<{ pw: number; f: number }> = ({ pw, f }) => {
  const gold = pw > 0.12;
  const n = 7;
  const spikes: P[] = [];
  for (let i = 0; i < n * 2 + 1; i++) {
    const a = Math.PI + (i / (n * 2)) * Math.PI;
    const tip = i % 2 === 1;
    const h = tip ? 44 + pw * 34 + (i % 3) * 6 + (gold ? 3 * Math.sin(f * 0.8 + i) : 0) : 36;
    spikes.push([Math.cos(a) * h, Math.sin(a) * h]);
  }
  return <path d={line(spikes) + "Z"} fill={gold ? GOLD : "#0a0a0a"} stroke="#0a0a0a" strokeWidth={5} strokeLinejoin="round" />;
};

const Stickman: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const pw = powerAt(t);
  const p = poseAt(t);
  const shake = pw > 0.05 ? [Math.sin(f * 2.3) * 3 * pw * 2, Math.cos(f * 3.1) * 2.5 * pw * 2] : [0, 0];
  const bob = t < 0.6 ? Math.sin(t * 7) * 2 : 0;
  // shaker: held until 2.0, then flung away
  const drinkK = easeInOut(clamp01((t - 0.6) / 0.6));
  const sip = t > 1.2 && t < 2.0 ? Math.sin((t - 1.2) * 14) * 2.5 : 0;
  const rot = -95 * drinkK;
  const lvl = t < 1.2 ? 0.8 : Math.max(0, 0.8 - ((t - 1.2) / 0.8) * 0.8);
  const throwK = clamp01((t - 2.0) / 0.5);
  const shakerAt: P = t < 2.0 ? [p.rH[0] + 4, p.rH[1] + 8 + sip] : [p.rH[0] + throwK * 220, p.rH[1] + 8 - throwK * 90 + throwK * throwK * 340];
  const shakerRot = t < 2.0 ? rot : rot + throwK * 540;
  return (
    <g transform={`translate(${540 + shake[0]} ${1000 + bob + shake[1]}) scale(1.2)`}>
      <Ground t={t} f={f} />
      <Aura pw={pw} f={f} />
      {/* legs: black outline + orange pants */}
      {[[p.hip, p.lK, p.lF], [p.hip, p.rK, p.rF]].map((leg, i) => (
        <React.Fragment key={i}>
          <Limb pts={leg as P[]} w={30} />
          <path d={line(leg as P[])} stroke={ORANGE} strokeWidth={17} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={leg[2][0]} cy={leg[2][1]} r={13} fill="#0a0a0a" stroke="#fff" strokeWidth={3} />
        </React.Fragment>
      ))}
      <Limb pts={[p.neck, p.hip]} w={12} />
      <Limb pts={[p.neck, p.lE, p.lH]} w={11} />
      <Limb pts={[p.neck, p.rE, p.rH]} w={11} />
      <circle cx={p.lH[0]} cy={p.lH[1]} r={14} fill="#0a0a0a" stroke="#fff" strokeWidth={3} />
      {t >= 2.0 && <circle cx={p.rH[0]} cy={p.rH[1]} r={14} fill="#0a0a0a" stroke="#fff" strokeWidth={3} />}
      <g transform={`translate(${p.head[0]} ${p.head[1]}) rotate(${-14 * drinkK * (t < 2 ? 1 : 0)})`}>
        <Hair pw={pw} f={f} />
        <circle r={40} fill="#0a0a0a" stroke="#fff" strokeWidth={4} />
        {pw > 0.3 && (
          <>
            <path d="M-22 -4 L-6 4" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
            <path d="M22 -4 L6 4" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
          </>
        )}
      </g>
      <Shaker at={shakerAt} rot={shakerRot} level={lvl} />
    </g>
  );
};

const PowerHud: React.FC<{ t: number }> = ({ t }) => {
  const v = powerLevel(t);
  const frac = clamp01(Math.log10(Math.max(v, 1)) / Math.log10(9001));
  const hot = t > 3.3;
  const txt = v.toLocaleString("en-US");
  return (
    <div style={{ position: "absolute", left: 250, width: 580, top: 262 }}>
      <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}>
        <Pill text="FLAVOR REVIEW" />
      </div>
      <div
        style={{
          borderRadius: 26,
          padding: "16px 28px 20px",
          background: "linear-gradient(180deg,rgba(18,18,21,.94),rgba(6,6,8,.94))",
          border: `2px solid ${hot ? GOLD : "rgba(255,255,255,.35)"}`,
          boxShadow: hot ? `0 0 36px ${GOLD}aa` : "0 0 22px rgba(255,255,255,.18)",
        }}
      >
        <div style={{ fontFamily: MONO, fontSize: 22, letterSpacing: 6, color: C.mist, textAlign: "center" }}>POWER LEVEL</div>
        <div style={{ textAlign: "center", margin: "8px 0 12px" }}>
          <Metal size={92} style={hot ? { filter: `drop-shadow(0 0 16px ${GOLD})` } : undefined}>
            {txt}
            {hot ? "+" : ""}
          </Metal>
        </div>
        <div style={{ height: 14, borderRadius: 9, background: "rgba(255,255,255,.12)", overflow: "hidden" }}>
          <div style={{ width: `${frac * 100}%`, height: "100%", background: hot ? `linear-gradient(90deg,${ORANGE},${GOLD})` : "linear-gradient(90deg,#8b8b93,#fff)" }} />
        </div>
      </div>
    </div>
  );
};

export const ReviewIntro: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const fade = clamp01((dur - f) / 8) * clamp01(f / 4);
  const flash = clamp01(1 - Math.abs(t - 3.45) / 0.18);
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <radialGradient id="aOuter"><stop offset="0" stopColor="#ffe26b" /><stop offset="1" stopColor="#ff9a10" /></radialGradient>
          <radialGradient id="aMid"><stop offset="0" stopColor="#fff0a0" /><stop offset="1" stopColor={GOLD} /></radialGradient>
          <radialGradient id="aIn"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#ffe98a" /></radialGradient>
          <filter id="aBlur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5" /></filter>
        </defs>
        <Stickman t={t} f={f} />
        {flash > 0 && <ellipse cx={540} cy={830} rx={120 + (1 - flash) * 360} ry={160 + (1 - flash) * 300} fill="none" stroke="#fff6c0" strokeWidth={14 * flash} opacity={flash} />}
      </svg>
      <PowerHud t={t} />
    </AbsoluteFill>
  );
};

// --- Tropical Blitz card -------------------------------------------------
export const FlavorCard: React.FC<{ dur: number }> = ({ dur }) => {
  const p = usePop(dur);
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bounce = spring({ frame: f, fps, config: { damping: 7, stiffness: 140, mass: 0.8 } });
  const rot = interpolate(bounce, [0, 1], [-14, -4]);
  return (
    <div style={{ position: "absolute", left: 55, top: 700, opacity: p.opacity, filter: p.filter, transform: `rotate(${rot}deg) scale(${0.72 * (0.8 + 0.2 * bounce)})`, transformOrigin: "0 0" }}>
      <Frame w={384} h={508} radius={30} shine={(f - 8) / 22}>
        <div style={{ padding: "16px 18px 0" }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}>
            <Pill text="FLAVOR REVIEW" style={{ fontSize: 19, padding: "7px 16px", letterSpacing: 3 }} />
          </div>
          <div style={{ borderRadius: 18, overflow: "hidden", background: "#fff" }}>
            <Img src={staticFile("tropical-blitz.png")} style={{ width: 340, height: 425, display: "block" }} />
          </div>
        </div>
      </Frame>
    </div>
  );
};

// --- Rating ----------------------------------------------------------------
export const RatingPanel: React.FC<{ dur: number; countStart: number }> = ({ dur, countStart }) => {
  const f = useCurrentFrame();
  const n = f < countStart ? 0 : Math.min(9, 1 + Math.floor((f - countStart) / 3));
  const done = f >= countStart + 8 * 3 + 6;
  const lockK = clamp01((f - (countStart + 30)) / 8);
  const col = done ? GREEN : "#fff";
  return (
    <Panel dur={dur} h={380}>
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 44, top: 34, fontFamily: MONO, fontSize: 24, letterSpacing: 6, color: C.mist }}>FLAVOR RATING</div>
        <div style={{ position: "absolute", right: 44, top: 28 }}>
          <Pill text="TROPICAL BLITZ" />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 84, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 14 }}>
          <span
            style={{
              fontFamily: DISPLAY, fontWeight: 700, fontSize: 210, lineHeight: 1,
              color: col, display: "inline-block", width: 160, textAlign: "center",
              textShadow: done ? `0 0 ${30 + 30 * lockK}px ${GREEN}, 0 0 80px ${GREEN}88` : "0 0 24px rgba(255,255,255,.6)",
              transform: `scale(${done ? 1 + 0.12 * (1 - lockK) : 1})`,
            }}
          >
            {n || ""}
          </span>
          <span style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 84, color: C.ash }}>/10</span>
        </div>
        <div style={{ position: "absolute", left: 44, right: 44, bottom: 40, display: "flex", gap: 8 }}>
          {Array.from({ length: 10 }, (_, i) => {
            const lit = i < n;
            return (
              <div key={i} style={{ flex: 1, height: 26, borderRadius: 7, background: lit ? (done ? GREEN : "#fff") : "rgba(255,255,255,.12)", boxShadow: lit ? `0 0 14px ${done ? GREEN : "#fff"}` : "none" }} />
            );
          })}
        </div>
      </div>
    </Panel>
  );
};

export const ReviewLayers: React.FC = () => {
  const T = REVIEW_TIMINGS;
  return (
    <>
      <Sequence from={sec(T.intro.at)} durationInFrames={sec(T.intro.dur)} layout="none">
        <ReviewIntro dur={sec(T.intro.dur)} />
      </Sequence>
      <Sequence from={sec(T.flavorCard.at)} durationInFrames={sec(T.flavorCard.dur)} layout="none">
        <FlavorCard dur={sec(T.flavorCard.dur)} />
      </Sequence>
      <Sequence from={sec(T.rating.at)} durationInFrames={sec(T.rating.dur)} layout="none">
        <div style={{ position: "absolute", left: 135, top: 850, transform: "scale(0.88)", transformOrigin: "0 0" }}>
          <RatingPanel dur={sec(T.rating.dur)} countStart={sec(T.rating.countAt - T.rating.at)} />
        </div>
      </Sequence>
    </>
  );
};

export const ReviewOverlay: React.FC = () => (
  <AbsoluteFill>
    <ReviewLayers />
  </AbsoluteFill>
);

/** Preview on a flat plate so stills are readable without the source. */
export const ReviewPlate: React.FC = () => (
  <AbsoluteFill style={{ background: "#8d8a86" }}>
    <ReviewLayers />
  </AbsoluteFill>
);

export const reviewFrames = () => sec(REVIEW_TIMINGS.total);
export { easeOut };
