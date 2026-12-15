import "./index.css";
import { Composition } from "remotion";
import { ReviewOverlay, ReviewPlate, reviewFrames } from "./Review";
import { REEL_FRAMES, Reel } from "./reel/Reel";
import { ArcheryHitClip, ArcheryMissClip } from "./ArcheryClips";
import { MyComposition } from "./Composition";
import {
  GenericScene,
  PWOverlay,
  PWPreview,
  StemCaffeine,
  StemHook,
  StemSynephrine,
  StemThermo,
} from "./Overlay";
import { FPS, OVERLAY_SECONDS, SOURCE_FRAMES, STEM_DUR, TIMINGS, s } from "./timings";

const common = { fps: FPS, width: 1080, height: 1920 } as const;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition id="ReviewOverlay" component={ReviewOverlay} durationInFrames={reviewFrames()} {...common} />
      <Composition id="ReviewPlate" component={ReviewPlate} durationInFrames={reviewFrames()} {...common} />
      <Composition id="Reel" component={Reel} durationInFrames={REEL_FRAMES} {...common} />
      <Composition id="ArcheryHit" component={ArcheryHitClip} durationInFrames={s(TIMINGS.archeryHit.dur)} {...common} />
      <Composition id="ArcheryMiss" component={ArcheryMissClip} durationInFrames={s(TIMINGS.archeryMiss.dur)} {...common} />
      <Composition id="GenericClip" component={GenericScene} durationInFrames={s(TIMINGS.generic.dur)} {...common} />
      <Composition id="PWOverlay" component={PWOverlay} durationInFrames={s(OVERLAY_SECONDS)} {...common} />
      <Composition id="PWPreview" component={PWPreview} durationInFrames={SOURCE_FRAMES} {...common} />
      <Composition id="StemHook" component={StemHook} durationInFrames={s(TIMINGS.hook.dur)} {...common} />
      <Composition id="StemCaffeine" component={StemCaffeine} durationInFrames={s(STEM_DUR.caffeine)} {...common} />
      <Composition id="StemSynephrine" component={StemSynephrine} durationInFrames={s(STEM_DUR.synephrine)} {...common} />
      <Composition id="StemThermo" component={StemThermo} durationInFrames={s(STEM_DUR.thermo)} {...common} />
    </>
  );
};
