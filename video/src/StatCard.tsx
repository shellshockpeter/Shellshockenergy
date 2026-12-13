import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { MONO } from "./fonts";
import { C, Metal, clamp01, easeOut, glow } from "./theme";

// Entrance/exit shared by every pop-up: springy scale + rise + blur-in,
// then a quick fade/shrink out over the last EXIT frames.
const EXIT = 9;
export const usePop = (dur: number, delay = 0) => {
  const frame = useCurrentFrame() - delay;
  const { fps } = useVideoConfig();
  const enter = spring({
    frame,
    fps,
    config: { damping: 13, stiffness: 170, mass: 0.7 },
  });
  const out = clamp01((frame - (dur - EXIT)) / EXIT);
  const vis = frame < 0 ? 0 : 1 - out;
  return {
    frame,
    enter,
    opacity: clamp01(frame / 4) * vis,
    transform: `translateY(${(1 - enter) * 60 + out * -20}px) scale(${0.86 + 0.14 * enter - out * 0.06})`,
    filter: (() => {
      const b = (1 - clamp01(frame / 8)) * 10 + out * 6;
      return b < 0.3 ? "none" : `blur(${b.toFixed(2)}px)`;
    })(),
  };
};

// Fixed-width digits so the counter doesn't jitter (Orbitron is proportional).
export const Digits: React.FC<{ value: number; size: number }> = ({
  value,
  size,
}) => (
  <span style={{ display: "inline-flex" }}>
    {value
      .toLocaleString("en-US")
      .split("")
      .map((d, i) => (
        <span
          key={i}
          style={{
            display: "inline-block",
            width: d === "," ? size * 0.4 : size * 0.82,
            textAlign: "center",
          }}
        >
          {d}
        </span>
      ))}
  </span>
);

const countAt = (frame: number, target: number, start = 6, len = 22) =>
  Math.round(target * easeOut((frame - start) / len));

// Gradient hairline border + dark glass body + white glow
export const Frame: React.FC<{
  w: number;
  h: number;
  radius: number;
  children: React.ReactNode;
  shine: number; // 0..1 sweep position, <0 or >1 hides
}> = ({ w, h, radius, children, shine }) => (
  <div
    style={{
      width: w,
      height: h,
      borderRadius: radius,
      padding: 2,
      background:
        "linear-gradient(135deg,rgba(255,255,255,.95),rgba(255,255,255,.10) 38%,rgba(255,255,255,.04) 62%,rgba(255,255,255,.5))",
      boxShadow:
        "0 0 36px rgba(255,255,255,.22), 0 0 110px rgba(255,255,255,.10), 0 30px 80px rgba(0,0,0,.65)",
    }}
  >
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        borderRadius: radius - 2,
        overflow: "hidden",
        background:
          "linear-gradient(145deg,#2a2a2f 0%,#111114 45%,#060607 100%)",
      }}
    >
      {/* top sheen */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(120% 70% at 20% -10%,rgba(255,255,255,.16),transparent 60%)",
        }}
      />
      {children}
      {shine >= 0 && shine <= 1 && (
        <div
          style={{
            position: "absolute",
            top: -40,
            bottom: -40,
            width: w * 0.35,
            left: -w * 0.35 + shine * w * 1.7,
            transform: "skewX(-20deg)",
            background:
              "linear-gradient(90deg,transparent,rgba(255,255,255,.28),transparent)",
          }}
        />
      )}
    </div>
  </div>
);

const Segments: React.FC<{ progress: number; count: number; w: number }> = ({
  progress,
  count,
  w,
}) => {
  const lit = Math.round(progress * count);
  const gap = 5;
  const sw = (w - gap * (count - 1)) / count;
  return (
    <div style={{ display: "flex", gap }}>
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          style={{
            width: sw,
            height: 12,
            borderRadius: 3,
            background:
              i < lit
                ? "linear-gradient(180deg,#fff,#a8a8b1)"
                : "rgba(255,255,255,.10)",
            boxShadow: i < lit ? "0 0 10px rgba(255,255,255,.6)" : "none",
          }}
        />
      ))}
    </div>
  );
};

const Pill: React.FC<{ text: string; frame: number }> = ({ text, frame }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: 12,
      padding: "10px 20px",
      borderRadius: 999,
      border: "1.5px solid rgba(255,255,255,.35)",
      background: "rgba(255,255,255,.07)",
      fontFamily: MONO,
      fontSize: 22,
      letterSpacing: 3,
      color: C.mist,
    }}
  >
    <span
      style={{
        width: 12,
        height: 12,
        borderRadius: 99,
        background: "#fff",
        boxShadow: "0 0 12px #fff, 0 0 26px rgba(255,255,255,.8)",
        opacity: 0.55 + 0.45 * Math.sin(frame / 4),
      }}
    />
    {text}
  </div>
);

const IconBox: React.FC<{ icon: React.ReactNode; size: number }> = ({
  icon,
  size,
}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.26,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "linear-gradient(160deg,#3a3a40,#0c0c0e)",
      border: "1.5px solid rgba(255,255,255,.35)",
      boxShadow:
        "inset 0 0 18px rgba(255,255,255,.12), 0 0 22px rgba(255,255,255,.18)",
      filter: glow(0.35, 0.5),
    }}
  >
    {icon}
  </div>
);

/** Wide SaaS-style notification card with a ticking counter. */
export const StatCard: React.FC<{
  label: string;
  value: number;
  unit?: string;
  tag: string;
  icon: React.ReactNode;
  dur: number;
  delay?: number;
}> = ({ label, value, unit = "MG", tag, icon, dur, delay = 0 }) => {
  const p = usePop(dur, delay);
  const n = countAt(p.frame, value);
  const progress = clamp01((p.frame - 6) / 22);
  const W = 880;
  return (
    <div
      style={{
        opacity: p.opacity,
        transform: p.transform,
        filter: p.filter,
        transformOrigin: "50% 50%",
      }}
    >
      <Frame w={W} h={228} radius={36} shine={(p.frame - 10) / 22}>
        <div
          style={{
            position: "absolute",
            left: 34,
            top: 30,
            display: "flex",
            gap: 30,
            alignItems: "center",
          }}
        >
          <IconBox icon={icon} size={132} />
          <div>
            <div
              style={{
                fontFamily: MONO,
                fontSize: 27,
                letterSpacing: 5,
                color: C.ash,
                marginBottom: 14,
              }}
            >
              {label}
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
              <Metal size={92}>
                <Digits value={n} size={92} />
              </Metal>
              <Metal size={36} style={{ opacity: 0.85 }}>
                {unit}
              </Metal>
            </div>
          </div>
        </div>
        <div style={{ position: "absolute", right: 34, top: 36 }}>
          <Pill text={tag} frame={p.frame} />
        </div>
        <div style={{ position: "absolute", left: 34, right: 34, bottom: 24 }}>
          <Segments progress={progress} count={26} w={W - 72} />
        </div>
      </Frame>
    </div>
  );
};

/** Square KPI tile (used for the 600 mg trio). */
export const StatTile: React.FC<{
  sub?: string;
  name: string;
  value: number;
  unit?: string;
  icon: React.ReactNode;
  dur: number;
  delay?: number;
  countDelay?: number; // extra frames before the number starts ticking
}> = ({ sub, name, value, unit = "MG", icon, dur, delay = 0, countDelay = 0 }) => {
  const p = usePop(dur, delay);
  const n = countAt(p.frame, value, 6 + countDelay, 20);
  const progress = clamp01((p.frame - 6 - countDelay) / 20);
  const W = 308;
  return (
    <div
      style={{
        opacity: p.opacity,
        transform: p.transform,
        filter: p.filter,
      }}
    >
      <Frame w={W} h={372} radius={34} shine={(p.frame - 10) / 22}>
        <div style={{ position: "absolute", left: 28, top: 28 }}>
          <IconBox icon={icon} size={96} />
        </div>
        <div
          style={{
            position: "absolute",
            left: 28,
            top: 150,
            right: 20,
          }}
        >
          <div
            style={{
              fontFamily: MONO,
              fontSize: 21,
              letterSpacing: 4,
              color: C.ash,
              height: 26,
            }}
          >
            {sub ?? ""}
          </div>
          <div style={{ marginTop: 6 }}>
            <Metal size={34} glowR={0.6}>
              {name}
            </Metal>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: 10,
              marginTop: 26,
            }}
          >
            <Metal size={84}>
              <Digits value={n} size={84} />
            </Metal>
            <Metal size={30} style={{ opacity: 0.85 }}>
              {unit}
            </Metal>
          </div>
        </div>
        <div style={{ position: "absolute", left: 28, right: 28, bottom: 26 }}>
          <Segments progress={progress} count={12} w={W - 60} />
        </div>
      </Frame>
    </div>
  );
};

