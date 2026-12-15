import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Bolt, Brain, Cordy, Flame, Leaf, Mane, Molecule } from "./Icons";
import { StatCard, StatTile } from "./StatCard";
import { HookCaption, StickPull } from "./StickPull";
import { ArcheryPanel } from "./Archery";
import { EnergyPanel } from "./Energy";
import { AggressionGraph, RepsMissedPanel } from "./Finale";
import { Caption, GenericTub, SleepingStick } from "./Scenes";
import { Thermo } from "./Thermo";
import { C, clamp01 } from "./theme";
import { HOOK_SPEED, STEM_DUR, TIMINGS as T, s } from "./timings";

// Layout (1080x1920): face lives ~y 600-1150, so cards sit above/below it.
const CARD_X = 100;

const Hook: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const fadeIn = clamp01(f / 4);
  const fadeOut = clamp01((dur - f) / 8);
  const a = Math.min(fadeIn, fadeOut);
  return (
    <AbsoluteFill style={{ opacity: a }}>
      {/* Dim the footage so the graphic reads; grey→black chrome vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(120% 70% at 50% 42%,rgba(52,52,58,.88) 0%,rgba(10,10,12,.93) 55%,rgba(0,0,0,.97) 100%)",
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.045) 1px,transparent 1px)",
          backgroundSize: "90px 90px",
          maskImage: "radial-gradient(70% 55% at 50% 50%,#000,transparent)",
          WebkitMaskImage: "radial-gradient(70% 55% at 50% 50%,#000,transparent)",
        }}
      />
      <div style={{ position: "absolute", left: 0, right: 0, top: 262, transform: "scale(0.85)", transformOrigin: "50% 0" }}>
        <HookCaption frame={f} speed={HOOK_SPEED} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 600,
          transform: "scale(0.96)",
          transformOrigin: "50% 0",
        }}
      >
        <StickPull localFrame={f} speed={HOOK_SPEED} />
      </div>
    </AbsoluteFill>
  );
};

const SceneFrame: React.FC<{
  caption: React.ReactNode;
  children: React.ReactNode;
  dx?: number;
  top: number;
  scale: number;
}> = ({ caption, dx = 0, top, scale, children }) => (
  <AbsoluteFill>
    <div style={{ position: "absolute", left: 0, right: 0, top: 262 }}>{caption}</div>
    <div
      style={{
        position: "absolute",
        top,
        left: dx,
        transform: `scale(${scale})`,
        transformOrigin: "50% 0",
      }}
    >
      {children}
    </div>
  </AbsoluteFill>
);

const sec = (x: number) => Math.round(x * 30);

export const GenericScene: React.FC = () => {
  const f = useCurrentFrame();
  const o = T.generic.at;
  const tubF = sec(T.generic.tubAt - o);
  return (
    <SceneFrame
      top={695}
      scale={0.78}
      dx={-70}
      caption={
        <Caption
          frame={f}
          lines={[["STOP", "SETTLING", "FOR"], ["GENERIC"], ["PRE-WORKOUT"], ["FORMULAS"]]}
          hot={["GENERIC"]}
          times={[0, 6, 15, 33, 45, 66]}
        />
      }
    >
      <Sequence from={tubF} layout="none">
        <GenericTub xFrame={s(T.generic.xAt - T.generic.tubAt)} dur={s(T.generic.dur) - tubF} />
      </Sequence>
    </SceneFrame>
  );
};

const SleepScene: React.FC = () => {
  const f = useCurrentFrame();
  const o = T.sleep.at;
  const w = [10.8, 11.1, 11.3, 11.75, 11.85, 12.1, 12.4, 12.6, 12.8].map((x) => sec(x - o));
  return (
    <SceneFrame
      top={715}
      scale={0.8}
      dx={-70}
      caption={
        <Caption
          frame={f}
          lines={[["LEAVING", "YOU"], ["TIRED"], ["JUST", "30", "MINUTES"], ["INTO", "YOUR", "LIFT"]]}
          hot={["TIRED", "30"]}
          times={w}
        />
      }
    >
      <SleepingStick dur={s(T.sleep.dur)} />
    </SceneFrame>
  );
};

export const OverlayLayers: React.FC = () => (
  <>
    <Sequence from={s(T.generic.at)} durationInFrames={s(T.generic.dur)} layout="none">
      <GenericScene />
    </Sequence>
    <Sequence from={s(T.sleep.at)} durationInFrames={s(T.sleep.dur)} layout="none">
      <SleepScene />
    </Sequence>

    <Sequence from={s(T.hook.at)} durationInFrames={s(T.hook.dur)} layout="none">
      <Hook dur={s(T.hook.dur)} />
    </Sequence>

    <Sequence from={s(T.nootropics.at)} durationInFrames={s(T.nootropics.dur)} layout="none">
      <div style={{ position: "absolute", left: CARD_X, top: 256 }}>
        <StatCard
          label="TOTAL NOOTROPICS"
          value={2800}
          tag="FOCUS"
          icon={<Brain />}
          dur={s(T.nootropics.dur)}
        />
      </div>
    </Sequence>

    <Sequence from={s(T.alphaGpc.at)} durationInFrames={s(T.alphaGpc.dur)} layout="none">
      <div style={{ position: "absolute", transform: "scale(0.9)", transformOrigin: "0 0", left: 104, top: 256 }}>
        <StatTile name="ALPHA GPC" value={600} icon={<Molecule />} dur={s(T.alphaGpc.dur)} />
      </div>
    </Sequence>
    <Sequence from={s(T.lionsMane.at)} durationInFrames={s(T.lionsMane.dur)} layout="none">
      <div style={{ position: "absolute", transform: "scale(0.9)", transformOrigin: "0 0", left: 104 + 302, top: 256 }}>
        <StatTile sub="ORGANIC" name="LION'S MANE" value={600} icon={<Mane />} dur={s(T.lionsMane.dur)} />
      </div>
    </Sequence>
    <Sequence from={s(T.cordyceps.at)} durationInFrames={s(T.cordyceps.dur)} layout="none">
      <div style={{ position: "absolute", transform: "scale(0.9)", transformOrigin: "0 0", left: 104 + 604, top: 256 }}>
        <StatTile
          sub="ORGANIC"
          name="CORDYCEPS"
          value={600}
          icon={<Cordy />}
          dur={s(T.cordyceps.dur)}
          countDelay={s(T.cordyceps.countAt - T.cordyceps.at)}
        />
      </div>
    </Sequence>

    <Sequence from={s(T.energy.at)} durationInFrames={s(T.energy.dur)} layout="none">
      <div style={{ position: "absolute", left: 135, top: 256, transform: "scale(0.88)", transformOrigin: "0 0" }}>
        <EnergyPanel dur={s(T.energy.dur)} />
      </div>
    </Sequence>

    <Sequence from={s(T.archeryHit.at)} durationInFrames={s(T.archeryHit.dur)} layout="none">
      <div style={{ position: "absolute", left: 135, top: 256, transform: "scale(0.88)", transformOrigin: "0 0" }}>
        <ArcheryPanel mode="hit" dur={s(T.archeryHit.dur)} />
      </div>
    </Sequence>

    <Sequence from={s(T.archeryMiss.at)} durationInFrames={s(T.archeryMiss.dur)} layout="none">
      <div style={{ position: "absolute", left: 135, top: 256, transform: "scale(0.88)", transformOrigin: "0 0" }}>
        <ArcheryPanel mode="miss" dur={s(T.archeryMiss.dur)} />
      </div>
    </Sequence>

    <Sequence from={s(T.aggression.at)} durationInFrames={s(T.aggression.dur)} layout="none">
      <div style={{ position: "absolute", left: 135, top: 256, transform: "scale(0.88)", transformOrigin: "0 0" }}>
        <AggressionGraph dur={s(T.aggression.dur)} />
      </div>
    </Sequence>

    <Sequence from={s(T.repsMissed.at)} durationInFrames={s(T.repsMissed.dur)} layout="none">
      <div style={{ position: "absolute", left: 135, top: 256, transform: "scale(0.88)", transformOrigin: "0 0" }}>
        <RepsMissedPanel dur={s(T.repsMissed.dur)} />
      </div>
    </Sequence>

    <Sequence from={s(T.tongkat.at)} durationInFrames={s(T.tongkat.dur)} layout="none">
      <div style={{ position: "absolute", left: CARD_X, top: 256 }}>
        <StatCard
          label="TONGKAT ALI"
          value={300}
          tag="DRIVE"
          icon={<Leaf />}
          dur={s(T.tongkat.dur)}
        />
      </div>
    </Sequence>
  </>
);

/** Transparent overlay (render as ProRes 4444 / WebM alpha). */
export const PWOverlay: React.FC = () => (
  <AbsoluteFill>
    <OverlayLayers />
  </AbsoluteFill>
);

/** Same overlay over the source footage (for stills / full composite). */
export const PWPreview: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.black }}>
    <OffthreadVideo src={staticFile("source.mp4")} />
    <OverlayLayers />
  </AbsoluteFill>
);

// Standalone stems: each element alone, transparent, starting at frame 0.
const stem = (el: React.ReactNode, bg?: boolean) => () => (
  <AbsoluteFill style={bg ? { background: "#000" } : undefined}>{el}</AbsoluteFill>
);
export const StemHook = stem(<Hook dur={s(T.hook.dur)} />);
// Not in this cut's audio: ready-made clips for when those lines are added.
export const StemCaffeine = stem(
  <div style={{ position: "absolute", left: CARD_X, top: 256 }}>
    <StatCard label="CAFFEINE" value={330} tag="STIM" icon={<Bolt />} dur={s(STEM_DUR.caffeine)} />
  </div>,
);
export const StemSynephrine = stem(
  <div style={{ position: "absolute", left: CARD_X, top: 256 }}>
    <StatCard label="SYNEPHRINE HCL" value={40} tag="THERMOGENIC" icon={<Flame />} dur={s(STEM_DUR.synephrine)} />
  </div>,
);
export const StemThermo = stem(
  <div style={{ position: "absolute", left: 210, top: 1150 }}>
    <Thermo dur={s(STEM_DUR.thermo)} />
  </div>,
);
