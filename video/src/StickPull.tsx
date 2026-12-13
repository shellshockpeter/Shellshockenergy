import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { MONO } from "./fonts";
import { C, Metal, clamp01, easeInOut, easeOut, rand } from "./theme";

type V = [number, number];

// Two-bone IK: returns the middle joint (elbow/knee). dir picks the bend side.
const ik = (a: V, b: V, l1: number, l2: number, dir: 1 | -1): V => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const d = Math.min(Math.max(Math.hypot(dx, dy), Math.abs(l1 - l2) + 1), l1 + l2 - 1);
  const ang = Math.atan2(dy, dx);
  const A = Math.acos(
    Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))),
  );
  const th = ang + dir * A;
  return [a[0] + l1 * Math.cos(th), a[1] + l1 * Math.sin(th)];
};

// ---- Scene constants (viewBox 1080 x 700) ----
const GROUND = 640;
const PULLEY: V = [360, 64];
const PR = 34;
const ROPE_L = PULLEY[0] - PR;
const ROPE_R = PULLEY[0] + PR;
const PLATE_R = 66;
const REST_Y = GROUND - PLATE_R;
const PULL = 130; // px of rope per pull
const HAND_TOP = 250;

// Timeline (seconds, relative to the scene start)
export const T = {
  strain: 0.45, // stuck: hands pull, weight won't move
  surge: 1.45, // the pre-workout "kicks in"
  pull0: 1.6, // 3 hand-over-hand pulls of 0.5 s
  pullLen: 0.5,
  end: 3.0,
};

export const sceneState = (t: number) => {
  // Cumulative rope pulled + hand height
  let pulled = 0;
  let hy = HAND_TOP;
  if (t >= T.strain && t < T.surge) {
    // straining: hands tug down a little, shaking, nothing moves
    const k = (t - T.strain) / (T.surge - T.strain);
    const tug = Math.sin(k * Math.PI * 7) * 0.5 + 0.5;
    hy = HAND_TOP + 22 * tug * (0.5 + k * 0.5);
  } else if (t >= T.surge) {
    for (let i = 0; i < 3; i++) {
      const s = T.pull0 + i * T.pullLen;
      const pullK = clamp01((t - s) / 0.3);
      const resetK = clamp01((t - s - 0.3) / 0.2);
      if (t >= s) {
        if (t < s + 0.3) {
          pulled += PULL * easeOut(pullK);
          hy = HAND_TOP + PULL * easeOut(pullK);
        } else {
          pulled += PULL;
          if (t < s + 0.5 && i < 2) hy = HAND_TOP + PULL * (1 - easeInOut(resetK));
          else hy = HAND_TOP + PULL;
        }
      }
    }
    if (t >= T.end) hy = HAND_TOP + PULL;
  }
  return { pulled, hy };
};

export const StickPull: React.FC<{ localFrame?: number; speed?: number }> = ({
  localFrame,
  speed = 1,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = ((localFrame ?? f) / fps) * speed;
  const { pulled, hy } = sceneState(t);

  const powered = clamp01((t - T.surge) / 0.15);
  const struggling = t >= T.strain && t < T.surge;
  const shake = struggling ? Math.sin(t * 90) * 2.5 : 0;

  // Weight: rises with rope, swings a touch once it tops out
  const swingK = Math.max(0, t - T.end);
  const swing = Math.exp(-swingK * 2.2) * Math.sin(swingK * 11) * 14;
  const wy = REST_Y - pulled;
  const wx = ROPE_L + swing;

  // Body: leans back and drops as each pull lands
  const load = clamp01((hy - HAND_TOP) / PULL);
  const hip: V = [
    560 + load * 14 + shake,
    470 + load * 16 + (struggling ? 6 : 0),
  ];
  const shoulder: V = [hip[0] + 38 + load * 18, hip[1] - 150 + load * 6];
  const neck: V = [shoulder[0] + 8, shoulder[1] - 14];
  const head: V = [neck[0] + 12, neck[1] - 36];
  const hand: V = [ROPE_R, hy];
  const hand2: V = [ROPE_R + 6, hy + 14];
  const elbow = ik(shoulder, hand, 140, 140, -1);
  const elbow2 = ik([shoulder[0] + 6, shoulder[1] + 4], hand2, 140, 140, -1);
  const footF: V = [498, GROUND];
  const footB: V = [650, GROUND];
  const kneeF = ik(hip, footF, 92, 96, 1);
  const kneeB = ik(hip, footB, 92, 96, 1);

  const strokeW = 11 + powered * 2;
  const stroke = `url(#chrome)`;
  const line = (pts: V[]) =>
    pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

  // Shockwaves from the chest when the surge hits
  const rings = [0, 0.14, 0.28].map((d) => clamp01((t - T.surge - d) / 0.7));

  // Sweat drops while straining
  const drops = struggling
    ? [0, 1, 2].map((i) => {
        const k = (((t - T.strain) * 1.8 + i / 3) % 1 + 1) % 1;
        return { x: head[0] + 30 + i * 12, y: head[1] - 10 + k * 70, o: 1 - k };
      })
    : [];

  const tail = Math.sin(t * 6) * 6;

  return (
    <svg
      width={1080}
      height={700}
      viewBox="0 0 1080 700"
      style={{ overflow: "visible" }}
    >
      <defs>
        <linearGradient id="chrome" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#d3d3da" />
          <stop offset="1" stopColor="#7d7d86" />
        </linearGradient>
        <linearGradient id="plate" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#56565d" />
          <stop offset="0.5" stopColor="#1d1d21" />
          <stop offset="1" stopColor="#0a0a0c" />
        </linearGradient>
        <linearGradient id="floor" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <filter id="g" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={6 + powered * 5} result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Floor glow */}
      <rect x={40} y={GROUND + 2} width={1000} height={4} fill="url(#floor)" filter="url(#g)" />
      <rect x={140} y={GROUND + 18} width={800} height={2} fill="url(#floor)" opacity={0.35} />

      {/* Ceiling beam + pulley */}
      <g filter="url(#g)">
        <path d="M200 26H520" stroke={stroke} strokeWidth={9} strokeLinecap="round" />
        <path d={`M${PULLEY[0]} 26V${PULLEY[1] - PR}`} stroke={stroke} strokeWidth={7} />
        <circle cx={PULLEY[0]} cy={PULLEY[1]} r={PR} fill="#0b0b0d" stroke={stroke} strokeWidth={7} />
        <circle cx={PULLEY[0]} cy={PULLEY[1]} r={7} fill="#fff" />
      </g>

      {/* Rope: left side down to the plate, right side to the hands */}
      <g filter="url(#g)" stroke={C.mist} strokeWidth={6} strokeLinecap="round" fill="none">
        <path d={`M${ROPE_L} ${PULLEY[1]} L${wx} ${wy - PLATE_R - 14}`} />
        <path d={`M${ROPE_R} ${PULLEY[1]} L${hand[0]} ${hand[1]}`} />
        <path
          d={`M${hand[0]} ${hand[1]} Q${hand[0] + 14 + tail} ${hand[1] + 60} ${hand[0] - 4 + tail * 1.4} ${hand[1] + 120}`}
          strokeDasharray="2 9"
          strokeWidth={7}
        />
      </g>

      {/* The weight (45 lb plate) */}
      <g transform={`translate(${wx} ${wy})`}>
        <g filter="url(#g)">
          <path d={`M0 ${-PLATE_R - 14}v14`} stroke={stroke} strokeWidth={5} />
          <circle r={PLATE_R} fill="url(#plate)" stroke={stroke} strokeWidth={6} />
          <circle r={PLATE_R - 16} fill="none" stroke="rgba(255,255,255,.35)" strokeWidth={2} />
          <circle r={11} fill="#050506" stroke={stroke} strokeWidth={4} />
        </g>
        <text
          y={PLATE_R - 28}
          textAnchor="middle"
          fontFamily={MONO}
          fontSize={19}
          fill="#d9d9df"
          letterSpacing={2}
        >
          45 LB
        </text>
      </g>

      {/* Shockwave rings */}
      {rings.map((k, i) =>
        k > 0 && k < 1 ? (
          <circle
            key={i}
            cx={shoulder[0] - 20}
            cy={shoulder[1] + 40}
            r={50 + easeOut(k) * 420}
            fill="none"
            stroke="#fff"
            strokeWidth={5 * (1 - k)}
            opacity={(1 - k) * 0.9}
            filter="url(#g)"
          />
        ) : null,
      )}

      {/* Stick figure */}
      <g
        filter="url(#g)"
        stroke={stroke}
        strokeWidth={strokeW}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        {/* back arm */}
        <path d={line([[shoulder[0] + 6, shoulder[1] + 4], elbow2, hand2])} opacity={0.55} />
        {/* legs */}
        <path d={line([hip, kneeB, footB])} opacity={0.75} />
        <path d={line([hip, kneeF, footF])} />
        {/* spine */}
        <path d={line([hip, shoulder, neck])} />
        {/* front arm */}
        <path d={line([shoulder, elbow, hand])} />
        {/* head */}
        <circle cx={head[0]} cy={head[1]} r={31} fill="#0a0a0c" />
      </g>
      {/* hands */}
      <circle cx={hand[0]} cy={hand[1]} r={11} fill="#fff" filter="url(#g)" />
      {/* face: flat while stuck, angry brow once powered */}
      <g stroke="#fff" strokeWidth={4.5} strokeLinecap="round">
        <path
          d={`M${head[0] - 18} ${head[1] - 6 - powered * 3}L${head[0] - 6} ${head[1] - 6 + powered * 4}`}
        />
        <path
          d={`M${head[0] + 2} ${head[1] - 6 + powered * 4}L${head[0] + 14} ${head[1] - 6 - powered * 3}`}
        />
      </g>
      {struggling && (
        <path
          d={`M${head[0] - 14} ${head[1] + 14}q12 -8 26 0`}
          stroke="#fff"
          strokeWidth={4}
          fill="none"
          strokeLinecap="round"
        />
      )}
      {drops.map((d, i) => (
        <path
          key={i}
          d={`M${d.x} ${d.y}q6 10 0 14q-6 -4 0 -14z`}
          fill="#fff"
          opacity={d.o * 0.9}
        />
      ))}

      {/* Strain lines on the plate while it's stuck */}
      {struggling &&
        [0, 1, 2, 3].map((i) => (
          <path
            key={i}
            d={`M${wx - 90 - i * 10} ${wy - 24 + i * 16}h-26`}
            stroke="#fff"
            strokeWidth={3}
            strokeLinecap="round"
            opacity={0.35 + 0.4 * rand(Math.floor(t * 20) + i)}
          />
        ))}
    </svg>
  );
};

/** Big 3-line hook caption, word-by-word pop. */
export const HookCaption: React.FC<{ frame: number; speed?: number }> = ({
  frame,
  speed = 1,
}) => {
  const lines = [
    ["YOUR", "PRE-WORKOUT"],
    ["IS", "FINALLY"],
    ["PULLING", "ITS", "WEIGHT"],
  ];
  let idx = 0;
  const flash = clamp01(1 - Math.abs((frame / 30) * speed - T.end) / 0.35);
  return (
    <div style={{ textAlign: "center" }}>
      <div
        style={{
          fontFamily: MONO,
          fontSize: 40,
          letterSpacing: 14,
          color: C.ash,
          marginBottom: 26,
          opacity: clamp01((frame - 2) / 6),
        }}
      >
        POV
      </div>
      {lines.map((ws, li) => (
        <div
          key={li}
          style={{ display: "flex", justifyContent: "center", gap: 22, marginBottom: 14 }}
        >
          {ws.map((w) => {
            const i = idx++;
            const k = easeOut((frame - 3 - i * 2) / 7);
            const hot = w === "WEIGHT";
            return (
              <span
                key={w}
                style={{
                  display: "inline-block",
                  opacity: k,
                  transform: `translateY(${(1 - k) * 36}px) scale(${0.9 + 0.1 * k})`,
                  filter: `blur(${(1 - k) * 8}px)`,
                }}
              >
                <Metal size={hot ? 92 : 70} glowR={hot ? 1 + flash * 2.2 : 1}>
                  {w}
                </Metal>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

