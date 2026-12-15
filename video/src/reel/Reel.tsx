import React from "react";
import { AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import "../fonts";
import R from "../reel.json";
import { SANS } from "../fonts";
import { BG, WHITE, clamp, eo, hash } from "./kit";
import { MarkerHighlight } from "./Marker";
import {
  BlendWord, CrashBack, CrashTakeover, EndCard, Headline, HookBack, LabelTakeover, ReHookBack, RepsBack, StackBack, TasteEquation, TasteWord, TubCard,
} from "./Graphics";
import { ROWS } from "./numbers";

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
const HITS = [A.takeA, A.num3, A.takeB, A.end];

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
  for (const h of HITS) if (t >= h && t < h + 0.4) amp = Math.max(amp, 7 * Math.exp(-(t - h) * 13));
  return [(hash(f * 2) - 0.5) * 2 * amp, (hash(f * 5 + 1) - 0.5) * 2 * amp];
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
const Dim: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const a = 0.55 * clamp(t / 0.3) * (1 - clamp((t - A.end + 0.1) / 0.3));
  return <AbsoluteFill style={{ background: `rgba(5,5,5,${a})` }} />;
};

// ---- captions: bold sans, max 3 words, ONE key word per phrase on a red marker swipe ----
const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  if (t >= A.end - 0.05) return null;
  const c = R.chunks.find((ch) => t >= ch.t - 0.02 && t < ch.end);
  if (!c) return null;
  const shown = c.words.filter((w) => t >= w.t - 0.02);
  const chars = c.words.reduce((n, w) => n + w.text.length, 0) + (c.words.length - 1) * 1.6;
  const size = Math.min(92, (940 / (chars * 0.74)) | 0);
  // one key word: the longest highlighted word in the phrase
  let key = -1;
  c.words.forEach((w, i) => { if (w.hot && (key < 0 || w.text.length > c.words[key].text.length)) key = i; });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1390, display: "flex", justifyContent: "center", alignItems: "center", gap: Math.round(size * 0.42), whiteSpace: "nowrap" }}>
      {shown.map((w) => {
        const i = c.words.indexOf(w);
        const age = clamp((t - w.t) / 0.1);
        const word = (
          <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1.1, textTransform: "uppercase", color: WHITE, letterSpacing: size * 0.01, textShadow: "0 4px 16px rgba(0,0,0,.55)", display: "inline-block", opacity: age, transform: `translateY(${(1 - eo(age)) * 14}px)` }}>
            {w.text}
          </span>
        );
        return i === key ? <MarkerHighlight key={i} at={fr(w.t)} seed={i + 3} pad={12}>{word}</MarkerHighlight> : <React.Fragment key={i}>{word}</React.Fragment>;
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
    {seq(A.num1, A.tastes, <TasteWord dur={d(A.num1, A.tastes)} />, "taste")}
    {seq(A.tastes, A.blitz, <TasteEquation badAt={fr(A.bad - A.tastes)} neqAt={fr(A.doesnt - A.tastes)} goodAt={fr(A.results - A.tastes)} dur={d(A.tastes, A.blitz)} />, "eq")}
    {seq(A.blitz, A.notcrazy, <TubCard pineAt={fr(A.pine - A.blitz)} dur={d(A.blitz, A.notcrazy)} />, "tub")}
    {seq(A.notcrazy, A.levelup, <Headline top={280} dur={d(A.notcrazy, A.levelup)} lines={[{ segs: [{ t: "not crazy", size: 96 }] }, { segs: [{ t: "artificial", gold: true, size: 150, mark: "strike", markAt: fr(A.artificial - A.notcrazy) }, { t: "flavoring", size: 96 }], at: fr(A.artificial - A.notcrazy) - 8 }]} />, "art")}
    {seq(A.levelup, A.num2, <Headline top={290} dur={d(A.levelup, A.num2)} lines={[{ segs: [{ t: "level", size: 120 }, { t: "up", gold: true, size: 150 }] }, { segs: [{ t: "to a taste you actually love", size: 56, dim: true }], at: fr(A.lovetaste - A.levelup) - 10 }]} />, "level")}
    {seq(A.num2, A.takeA, <BlendWord awayAt={9999} subAt={fr(A.unf - A.num2)} dur={d(A.num2, A.takeA)} />, "blend1")}
    {seq(A.takeAend, A.num3, <BlendWord awayAt={fr(A.away - A.takeAend)} subAt={9999} index={false} dur={d(A.takeAend, A.num3)} />, "blend2")}
    {seq(A.num3, A.lose, <ReHookBack nootAt={fr(A.nootropics - A.num3)} dur={d(A.num3, A.lose)} />, "rehook")}
    {seq(A.lose, A.killing, <RepsBack loseAt={fr(0.55)} dur={d(A.lose, A.killing)} />, "reps")}
    {seq(A.killing, A.spikes, <Headline top={290} dur={d(A.killing, A.spikes)} lines={[{ segs: [{ t: "killing your", size: 96 }] }, { segs: [{ t: "gains", gold: true, size: 190, mark: "underline", markAt: fr(A.gains - A.killing) }], at: 6 }]} />, "gains")}
    {seq(A.spikes, A.takeB, <CrashBack dur={d(A.spikes, A.takeB)} />, "crash")}
    {seq(A.takeBend, A.got, <TubCard pineAt={0} dur={d(A.takeBend, A.got)} />, "tub2")}
    {seq(A.got, A.sick, <StackBack totalAt={fr(A["2800"] - A.got)} rowAt={ROWS.map((_, i) => fr([A.alpha, A.lion, A.cordy, A.tyro][i] - A.got))} circleAt={fr(A["2800"] - A.got) + 30} dur={d(A.got, A.sick)} />, "stack")}
    {seq(A.sick, A.thisis, <Headline top={290} dur={d(A.sick, A.thisis)} lines={[{ segs: [{ t: "sick of", size: 90 }] }, { segs: [{ t: "generic", gold: true, size: 170, mark: "strike", markAt: fr(A.generic - A.sick) }], at: 6 }]} />, "generic")}
    {seq(A.thisis, A.end, <Headline top={290} dur={d(A.thisis, A.end)} lines={[{ segs: [{ t: "hands down", size: 96 }] }, { segs: [{ t: "the best formula", gold: true, size: 120 }], at: 8 }]} />, "best")}
  </>
);

/** Takeovers + end card: on top of everything. */
export const FrontGraphics: React.FC = () => (
  <>
    {seq(A.takeA, A.takeAend, <LabelTakeover hideAt={fr(A.hide - A.takeA)} circleAt={fr(A.prop1 - A.takeA)} markAt={fr(A.underdose - A.takeA)} dur={d(A.takeA, A.takeAend)} />, "label")}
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
    <Sfx />
  </AbsoluteFill>
);

