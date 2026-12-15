import React from "react";
import { AbsoluteFill } from "remotion";
import { ArcheryPanel } from "./Archery";
import { TIMINGS as T, s } from "./timings";

const Stage: React.FC<{ mode: "hit" | "miss"; dur: number }> = ({ mode, dur }) => (
  <AbsoluteFill>
    <div style={{ position: "absolute", left: 135, top: 256, transform: "scale(0.88)", transformOrigin: "0 0" }}>
      <ArcheryPanel mode={mode} dur={dur} />
    </div>
  </AbsoluteFill>
);
export const ArcheryHitClip: React.FC = () => <Stage mode="hit" dur={s(T.archeryHit.dur)} />;
export const ArcheryMissClip: React.FC = () => <Stage mode="miss" dur={s(T.archeryMiss.dur)} />;
