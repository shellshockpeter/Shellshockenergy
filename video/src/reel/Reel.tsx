import React from "react";
import { AbsoluteFill, Audio, Freeze, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import "../fonts";
import R from "../reel.json";
import { BRAND } from "../fonts";
import { BG, Heavy, NEON, clamp, eo, hash } from "./kit";
import {
  BlendGraphic, CrashGraphic, EndCard, FlavorCard, HookGraphic, ReHook, RepsGraphic, StackGraphic, TasteEquation, TasteLabel,
} from "./Graphics";

const FPS = R.fps;
const fr = (s: number) => Math.round(s * FPS);
export const REEL_FRAMES = fr(R.total);
const A = R.A as Record<string, number>;

// ---- punch-in zoom + hit shake (video layer only) -------------------------
const BEATS: number[] = (() => {
  const set = new Set<number>(R.segs.map((s) => s.out));
  for (let t = 0; t < R.speech; t += 2.4) set.add(Math.round(t * 100) / 100);
  return [...set].sort((a, b) => a - b);
})();
const CYCLE = [1.06, 1.12, 1.08, 1.14, 1.07];
const HITS = [A.three, A.third, A.tastes, A.doesnt, A.underdose, A.num3, A.crash, A.end];

const zoomAt = (t: number) => {
  let i = 0;
  while (i + 1 < BEATS.length && BEATS[i + 1] <= t) i++;
  const prev = CYCLE[(i + CYCLE.length - 1) % CYCLE.length];
  let z = prev + (CYCLE[i % CYCLE.length] - prev) * eo((t - BEATS[i]) / 0.16);
  // re-hook: fast punch to 1.32 that eases back
  const d = t - A.num3;
  if (d >= 0 && d < 0.9) z = Math.max(z, 1.32 - 0.16 * eo(d / 0.9));
  return z;
};
const shakeAt = (t: number, f: number) => {
  let amp = 0;
  for (const h of HITS) if (t >= h && t < h + 0.35) amp = Math.max(amp, 14 * Math.exp(-(t - h) * 12));
  return [(hash(f * 2) - 0.5) * 2 * amp, (hash(f * 5 + 1) - 0.5) * 2 * amp];
};

const SourceVideo: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const z = zoomAt(t);
  const [sx, sy] = shakeAt(t, f);
  const segs = R.segs;
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{ transform: `translate(${sx}px,${sy}px) scale(${z})`, transformOrigin: "50% 47%" }}>
        {segs.map((s, i) => {
          const from = fr(s.out);
          const to = i + 1 < segs.length ? fr(segs[i + 1].out) : fr(R.speech);
          const n = to - from;
          return (
            <Sequence key={i} from={from} durationInFrames={n} layout="none">
              <OffthreadVideo
                src={staticFile("ingredientexplainer.mp4")}
                startFrom={fr(s.src)}
                volume={(lf) => Math.min(1, lf / 2, (n - lf) / 2)}
                style={{ width: 1080, height: 1920 }}
              />
            </Sequence>
          );
        })}
        <Sequence from={fr(R.speech)} layout="none">
          <Freeze frame={0}>
            <OffthreadVideo src={staticFile("ingredientexplainer.mp4")} startFrom={fr(R.srcEnd) - 2} muted style={{ width: 1080, height: 1920 }} />
          </Freeze>
        </Sequence>
      </AbsoluteFill>
      {/* subtle vignette so graphics/captions read */}
      <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 50%,transparent 55%,rgba(0,0,0,.45))" }} />
    </AbsoluteFill>
  );
};

// ---- captions (word-by-word, key word neon green) ---------------------------
const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  if (t >= A.end - 0.05) return null;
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
          <span
            key={i}
            style={{
              fontFamily: BRAND,
              fontSize: size,
              lineHeight: 1,
              textTransform: "uppercase",
              color: w.hot ? NEON : "#fff",
              transform: `scale(${pop})`,
              WebkitTextStroke: `${size * 0.09}px #000`,
              paintOrder: "stroke fill",
              textShadow: w.hot ? `0 0 ${size * 0.3}px ${NEON}aa, 0 6px 0 #000` : "0 6px 0 #000",
              display: "inline-block",
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

const seq = (a: number, b: number, el: React.ReactNode, key: string) => (
  <Sequence key={key} from={fr(a)} durationInFrames={Math.max(1, fr(b) - fr(a))} layout="none">
    {el}
  </Sequence>
);

export const Graphics: React.FC = () => {
  const d = (a: number, b: number) => fr(b) - fr(a);
  return (
    <>
      {seq(0, A.num1, <HookGraphic swapAt={fr(A.third)} dur={d(0, A.num1)} />, "hook")}
      {seq(A.num1, A.num2, <TasteLabel dur={d(A.num1, A.num2)} />, "tl")}
      {seq(A.tastes, A.blitz, <TasteEquation neqAt={fr(A.doesnt - A.tastes)} goodAt={fr(A.results - A.tastes)} dur={d(A.tastes, A.blitz)} />, "eq")}
      {seq(A.blitz, A.num2, <FlavorCard pineAt={fr(A.pine - A.blitz)} mangoAt={fr(A.mango - A.blitz)} dur={d(A.blitz, A.num2)} />, "can")}
      {seq(A.num2, A.num3, <BlendGraphic hideAt={fr(A.hide - A.num2)} stampAt={fr(A.underdose - A.num2)} awayAt={fr(A.away - A.num2)} dur={d(A.num2, A.num3)} />, "blend")}
      {seq(A.num3, A.lose, <ReHook nootAt={fr(A.nootropics - A.num3)} dur={d(A.num3, A.lose)} />, "rehook")}
      {seq(A.lose, A.gives, <RepsGraphic loseAt={fr(0.55)} dur={d(A.lose, A.gives)} />, "reps")}
      {seq(A.gives, A.got, <CrashGraphic crashAt={fr(A.crash - A.gives)} markAt={fr(A.thirty - A.gives)} dur={d(A.gives, A.got)} />, "crash")}
      {seq(A.got, A.end, <StackGraphic totalAt={fr(A["2800"] - A.got)} rowAt={[fr(A.alpha - A.got), fr(A.lion - A.got), fr(A.cordy - A.got)]} dur={d(A.got, A.end)} />, "stack")}
      {seq(A.end, R.total, <EndCard />, "end")}
    </>
  );
};

export const Sfx: React.FC = () => (
  <>
    {R.sfx.map((s, i) => (
      <Sequence key={i} from={fr(s.t)} layout="none">
        <Audio src={staticFile(`sfx/${s.f}.wav`)} volume={s.v * 0.55} />
      </Sequence>
    ))}
  </>
);

export const Reel: React.FC = () => (
  <AbsoluteFill style={{ background: BG }}>
    <SourceVideo />
    <Graphics />
    <Captions />
    <Sfx />
  </AbsoluteFill>
);

// Preview helper so each graphic can be stilled alone on a plain plate.
export const ReelGraphicsOnly: React.FC = () => (
  <AbsoluteFill style={{ background: "#1b1b1d" }}>
    <Graphics />
    <Captions />
  </AbsoluteFill>
);
export { Heavy };
