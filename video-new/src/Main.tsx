import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const Main: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = spring({ frame, fps, config: { damping: 12 } });
  const opacity = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill className="bg-black items-center justify-center">
      <h1
        className="text-white text-8xl font-black tracking-widest"
        style={{ transform: `scale(${scale})`, opacity }}
      >
        SHELL SHOCK
      </h1>
    </AbsoluteFill>
  );
};
