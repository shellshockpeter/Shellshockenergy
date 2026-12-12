import "./index.css";
import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import {
  PWOverlay,
  PWPreview,
  StemCaffeine,
  StemHook,
  StemSynephrine,
  StemThermo,
} from "./Overlay";
import { FPS, OVERLAY_SECONDS, SOURCE_FRAMES, TIMINGS, s } from "./timings";

const common = { fps: FPS, width: 1080, height: 1920 } as const;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition id="PWOverlay" component={PWOverlay} durationInFrames={s(OVERLAY_SECONDS)} {...common} />
      <Composition id="PWPreview" component={PWPreview} durationInFrames={SOURCE_FRAMES} {...common} />
      <Composition id="StemHook" component={StemHook} durationInFrames={s(TIMINGS.hook.dur)} {...common} />
      <Composition id="StemCaffeine" component={StemCaffeine} durationInFrames={s(TIMINGS.caffeine.dur)} {...common} />
      <Composition id="StemSynephrine" component={StemSynephrine} durationInFrames={s(TIMINGS.synephrine.dur)} {...common} />
      <Composition id="StemThermo" component={StemThermo} durationInFrames={s(TIMINGS.thermo.dur)} {...common} />
    </>
  );
};
