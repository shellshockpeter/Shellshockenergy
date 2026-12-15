import React from "react";
import { AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import "../fonts";
import R from "../reel.json";
import { BRAND } from "../fonts";
import { BG, Heavy, NEON, clamp, eo, hash } from "./kit";
import {
  BlendWord, CrashBack, CrashTakeover, EndCard, FlavorCard, HookBack, LabelTakeover, ReHookBack, RepsBack, StackBack,
  StayAway, TasteChips, TasteEquation, TasteWord,
} from "./Graphics";

const FPS = R.fps;
const fr = (s: number) => Math.round(s * FPS);
export const REEL_FRAMES = fr(R.total);
const A = R.A as Record<string, number>;

// ---- camera: hard cuts between a wide shot and punch-ins, each with a slow push ----
const BEATS: number[] = (() => {
  const set = new Set<number>(R.segs.map((s) => s.out));
  for (let t = 0; t < R.speech; t += 2.2) set.add(Math.round(t * 100) / 100);
  return [...set].sort((a, b) => a - b);
})();
// base scale per beat: 1.00 = wide (the original framing), >1 = punch-in
const CYCLE = [1.0, 1.13, 1.0, 1.16, 1.03, 1.12];
const HITS = [A.three, A.third, A.tastes, A.doesnt, A.results, A.takeA, A.underdose, A.num3, A.nootropics, A.takeB, A.crash, A.got, A.end];

const camAt = (t: number) => {
  let i = 0;
  while (i + 1 < BEATS.length && BEATS[i + 1] <= t) i++;
  const len = (BEATS[i + 1] ?? R.speech + 1) - BEATS[i];
  let z = CYCLE[i % CYCLE.length] + 0.045 * clamp((t - BEATS[i]) / len);
  const d = t - A.num3;
  if (d >= 0 && d < 0.9) z = Math.max(z, 1.34 - 0.18 * eo(d / 0.9));
  return z;
};
const shakeAt = (t: number, f: number) => {
  let amp = 0;
  for (const h of HITS) if (t >= h && t < h + 0.4) amp = Math.max(amp, 22 * Math.exp(-(t - h) * 11));
  return [(hash(f * 2) - 0.5) * 2 * amp, (hash(f * 5 + 1) - 0.5) * 2 * amp];
};
const flashAt = (t: number) => {
  let a = 0;
  for (const h of HITS) if (t >= h && t < h + 0.2) a = Math.max(a, 0.38 * (1 - (t - h) / 0.2));
  return a;
};

const srcFrameAt = (f: number) => {
  const t = f / FPS;
  let i = 0;
  while (i + 1 < R.segs.length && R.segs[i + 1].out <= t) i++;
  const s = R.segs[i];
  if (t >= R.speech) return fr(R.srcEnd) - 2;
  return Math.min(fr(R.srcEnd) - 2, fr(s.src) + (f - fr(s.out)));
};

const Footage: React.FC<{ cutout?: boolean }> = ({ cutout }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const z = camAt(t);
  const [sx, sy] = shakeAt(t, f);
  const segs = R.segs;
  const idx = srcFrameAt(f);
  const maskUrl = staticFile(`mask/m_${String(idx).padStart(4, "0")}.png`);
  const [ready, setReady] = React.useState(!cutout);
  const [h] = React.useState(() => (cutout ? delayRender("mask") : 0));
  React.useEffect(() => {
    if (!cutout) return;
    const im = new window.Image();
    im.onload = () => im.decode().catch(() => undefined).then(() => { setReady(true); continueRender(h); });
    im.onerror = () => { setReady(true); continueRender(h); };
    im.src = maskUrl;
  }, [cutout, maskUrl, h]);
  const mask = cutout ? { WebkitMaskImage: `url(${maskUrl})`, maskImage: `url(${maskUrl})`, WebkitMaskSize: "100% 100%", maskSize: "100% 100%", WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat" } : {};
  return (
    <AbsoluteFill style={{ transform: `translate(${sx}px,${sy}px) scale(${z})`, transformOrigin: "50% 47%", ...mask, opacity: ready ? 1 : 0 }}>
      {segs.map((s, i) => {
        const from = fr(s.out);
        const to = i + 1 < segs.length ? fr(segs[i + 1].out) : fr(R.speech);
        const n = to - from;
        return (
          <Sequence key={i} from={from} durationInFrames={n} layout="none">
            <OffthreadVideo src={staticFile("ingredientexplainer.mp4")} startFrom={fr(s.src)} muted={!!cutout} volume={(lf) => Math.min(1, lf / 2, (n - lf) / 2)} style={{ width: 1080, height: 1920 }} />
          </Sequence>
        );
      })}
      <Sequence from={fr(R.speech)} layout="none">
        <Freeze frame={0}>
          <OffthreadVideo src={staticFile("ingredientexplainer.mp4")} startFrom={fr(R.srcEnd) - 2} muted style={{ width: 1080, height: 1920 }} />
        </Freeze>
      </Sequence>
    </AbsoluteFill>
  );
};

// ---- texture ---------------------------------------------------------------
const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return <Img src={staticFile(`grain/g${f % 6}.png`)} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, opacity: 0.16, mixBlendMode: "overlay" }} />;
};
const Vignette: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(110% 75% at 50% 48%,transparent 42%,rgba(0,0,0,.62) 100%)" }} />
);
const Flash: React.FC = () => {
  const f = useCurrentFrame();
  const a = flashAt(f / FPS);
  return a > 0.01 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${a})`, mixBlendMode: "screen" }} /> : null;
};
const Dim: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const a = 0.55 * clamp(t / 0.3) * (1 - clamp((t - A.end + 0.1) / 0.3));
  return <AbsoluteFill style={{ background: `rgba(5,5,5,${a})` }} />;
};

// ---- captions (word-by-word, key word neon green) ---------------------------
const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  if (t >= A.end - 0.05) return null;
  if ((t >= A.takeA && t < A.takeAend) || (t >= A.takeB && t < A.takeBend)) {
    // keep captions during takeovers too (they are on top)
  }
  const c = R.chunks.find((ch) => t >= ch.t - 0.02 && t < ch.end);
  if (!c) return null;
  const shown = c.words.filter((w) => t >= w.t - 0.02);
  const chars = c.words.reduce((n, w) => n + w.text.length + 1, 0);
  const size = Math.min(104, (960 / (chars * 0.52)) | 0);
  const last = shown[shown.length - 1];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1385, display: "flex", justifyContent: "center", gap: size * 0.22, whiteSpace: "nowrap" }}>
      {shown.map((w, i) => {
        const age = clamp((t - w.t) / 0.12);
        const pop = w === last ? 1.22 - 0.22 * eo(age) : 1;
        return (
          <span key={i} style={{ fontFamily: BRAND, fontSize: size, lineHeight: 1, textTransform: "uppercase", color: w.hot ? NEON : "#fff", transform: `scale(${pop})`, WebkitTextStroke: `${size * 0.09}px #000`, paintOrder: "stroke fill", textShadow: w.hot ? `0 0 ${size * 0.3}px ${NEON}aa, 0 6px 0 #000` : "0 6px 0 #000", display: "inline-block" }}>
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

const seq = (a: number, b: number, el: React.ReactNode, key: string) => (
  <Sequence key={key} from={fr(a)} durationInFrames={Math.max(1, fr(b) - fr(a))} layout="none">{el}</Sequence>
);
const d = (a: number, b: number) => fr(b) - fr(a);

/** Big type + cards: sit BETWEEN the background and the speaker cutout. */
export const BackGraphics: React.FC = () => (
  <>
    {seq(0, A.num1, <HookBack swapAt={fr(A.third)} dur={d(0, A.num1)} />, "hook")}
    {seq(A.num1, A.blitz, <TasteWord dur={d(A.num1, A.blitz)} />, "taste")}
    {seq(A.tastes, A.blitz, <TasteEquation neqAt={fr(A.doesnt - A.tastes)} goodAt={fr(A.results - A.tastes)} dur={d(A.tastes, A.blitz)} />, "eq")}
    {seq(A.blitz, A.num2, <FlavorCard dur={d(A.blitz, A.num2)} />, "can")}
    {seq(A.num2, A.takeA, <BlendWord dur={d(A.num2, A.takeA)} />, "blend1")}
    {seq(A.takeAend, A.num3, <BlendWord dur={d(A.takeAend, A.num3)} />, "blend2")}
    {seq(A.num3, A.lose, <ReHookBack nootAt={fr(A.nootropics - A.num3)} dur={d(A.num3, A.lose)} />, "rehook")}
    {seq(A.lose, A.gives, <RepsBack loseAt={fr(0.55)} dur={d(A.lose, A.gives)} />, "reps")}
    {seq(A.gives, A.takeB, <CrashBack crashAt={107} markAt={999} dur={d(A.gives, A.takeB)} />, "crash")}
    {seq(A.got, A.end, <StackBack rowAt={[fr(A.alpha - A.got), fr(A.lion - A.got), fr(A.cordy - A.got)]} dur={d(A.got, A.end)} />, "stack")}
  </>
);

/** Takeovers, stamps, chips, end card: on top of everything. */
export const FrontGraphics: React.FC = () => (
  <>
    {seq(A.pine, A.num2, <TasteChips pineAt={0} mangoAt={fr(A.mango - A.pine)} dur={d(A.pine, A.num2)} />, "chips")}
    {seq(A.takeA, A.takeAend, <LabelTakeover hideAt={fr(A.hide - A.takeA)} stampAt={fr(A.underdose - A.takeA)} dur={d(A.takeA, A.takeAend)} />, "label")}
    {seq(A.away, A.num3, <StayAway dur={d(A.away, A.num3)} />, "away")}
    {seq(A.takeB, A.takeBend, <CrashTakeover crashAt={fr(A.crash - A.takeB)} markAt={fr(A.thirty - A.takeB)} dur={d(A.takeB, A.takeBend)} />, "crashfull")}
    {seq(A.end, R.total, <EndCard />, "end")}
  </>
);

export const Sfx: React.FC = () => (
  <>
    {R.sfx.map((s, i) => (
      <Sequence key={i} from={fr(s.t)} layout="none">
        <Audio src={staticFile(`sfx/${s.f}.wav`)} volume={s.v * 0.6} />
      </Sequence>
    ))}
  </>
);

export const Reel: React.FC = () => (
  <AbsoluteFill style={{ background: BG }}>
    <Footage />
    <Dim />
    <BackGraphics />
    <Footage cutout />
    <FrontGraphics />
    <Captions />
    <Vignette />
    <Grain />
    <Flash />
    <Sfx />
  </AbsoluteFill>
);

export { Heavy };
