import React from "react";
import { useCurrentFrame, useVideoConfig, spring } from "remotion";
import { DISPLAY, MONO } from "./fonts";
import { C, Metal, clamp01, easeOut } from "./theme";

type V = [number, number];
const line = (pts: V[]) =>
  pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

const RED = "#ff2d2d";

/** Word-by-word pop caption (same look as the hook). */
export const Caption: React.FC<{
  frame: number;
  lines: string[][];
  hot?: string[];
  times?: number[];
}> = ({ frame, lines, hot = [], times }) => {
  let idx = 0;
  return (
    <div style={{ textAlign: "center" }}>
      {lines.map((ws, li) => (
        <div
          key={li}
          style={{ display: "flex", justifyContent: "center", gap: 22, marginBottom: 14 }}
        >
          {ws.map((w) => {
            const i = idx++;
            const k = easeOut((frame - (times ? times[i] : 2 + i * 3)) / 7);
            const isHot = hot.includes(w);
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
                <Metal halo size={isHot ? 100 : 72}>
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

/** A deliberately bland "GENERIC" pre-workout tub, then a red X slams through it. */
export const GenericTub: React.FC<{ xFrame: number; dur: number }> = ({
  xFrame,
  dur,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const drop = spring({ frame: f, fps, config: { damping: 11, stiffness: 120, mass: 0.9 } });
  const out = clamp01((f - (dur - 6)) / 6);

  const k = f - xFrame; // frames since the X hit
  const a1 = clamp01(k / 5); // first stroke draws
  const a2 = clamp01((k - 4) / 5); // second stroke draws
  const hit = k >= 0;
  const shake = hit && k < 14 ? Math.sin(k * 2.6) * 16 * Math.exp(-k / 5) : 0;
  const flash = hit ? Math.exp(-Math.max(0, k) / 4) : 0;
  const dead = clamp01(k / 8); // tub dulls after the X

  const L1 = Math.hypot(380, 420);
  return (
    <svg
      width={1080}
      height={700}
      viewBox="0 0 1080 700"
      style={{ overflow: "visible", opacity: 1 - out }}
    >
      <defs>
        <linearGradient id="tubBody" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#141416" />
          <stop offset="0.22" stopColor="#66666d" />
          <stop offset="0.5" stopColor="#3d3d43" />
          <stop offset="1" stopColor="#101012" />
        </linearGradient>
        <linearGradient id="tubLid" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0c0c0e" />
          <stop offset="0.25" stopColor="#3b3b41" />
          <stop offset="1" stopColor="#09090a" />
        </linearGradient>
        <filter id="rg" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="10" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="wg" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* floor shadow */}
      <ellipse cx={540} cy={650} rx={230} ry={20} fill="#000" opacity={0.35} />

      <g
        transform={`translate(${shake} ${(1 - drop) * -480}) rotate(${(1 - drop) * -14} 540 400)`}
        opacity={1 - dead * 0.35}
      >
        <path
          d="M372 150H708V220H698V590a36 36 0 0 1-36 36H418a36 36 0 0 1-36-36V220H372z"
          fill="#000"
          stroke="#000"
          strokeWidth={14}
          strokeLinejoin="round"
          opacity={0.55}
        />
        <g filter="url(#wg)">
          {/* lid */}
          <rect x={372} y={150} width={336} height={70} rx={18} fill="url(#tubLid)" stroke="#bdbdc4" strokeWidth={3} />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <line key={i} x1={400 + i * 40} y1={160} x2={400 + i * 40} y2={210} stroke="#fff" strokeOpacity={0.12} strokeWidth={3} />
          ))}
          {/* body */}
          <path
            d="M382 220H698V590a36 36 0 0 1-36 36H418a36 36 0 0 1-36-36z"
            fill="url(#tubBody)"
            stroke="#bdbdc4"
            strokeWidth={3}
          />
        </g>
        {/* plain, flat label */}
        <rect x={400} y={275} width={280} height={270} rx={10} fill="#dcdce1" />
        <text x={540} y={360} textAnchor="middle" fontFamily={MONO} fontSize={52} letterSpacing={3} fill="#222226">
          GENERIC
        </text>
        <line x1={430} y1={385} x2={650} y2={385} stroke="#222226" strokeWidth={3} />
        <text x={540} y={428} textAnchor="middle" fontFamily={MONO} fontSize={30} letterSpacing={2} fill="#3a3a40">
          PRE-WORKOUT
        </text>
        <text x={540} y={480} textAnchor="middle" fontFamily={MONO} fontSize={22} letterSpacing={2} fill="#55555c">
          30 SERVINGS
        </text>
        <text x={540} y={515} textAnchor="middle" fontFamily={MONO} fontSize={18} letterSpacing={2} fill="#77777e">
          NET WT 10.6 OZ
        </text>
      </g>

      {/* the red X */}
      {hit && (
        <g
          filter="url(#rg)"
          stroke={RED}
          strokeWidth={34}
          strokeLinecap="round"
          fill="none"
          transform={`translate(${shake * 0.4} 0)`}
        >
          <line
            x1={350}
            y1={190}
            x2={350 + 380 * a1}
            y2={190 + 420 * a1}
            strokeDasharray={`${L1}`}
          />
          <line x1={730} y1={190} x2={730 - 380 * a2} y2={190 + 420 * a2} />
        </g>
      )}
      {flash > 0.02 && (
        <circle cx={540} cy={400} r={120 + (1 - flash) * 380} fill="none" stroke={RED} strokeWidth={6 * flash} opacity={flash} />
      )}
    </svg>
  );
};

/** Stickman asleep on a flat gym bench, snoring Z's. */
export const SleepingStick: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const enter = easeOut(f / 10);
  const out = clamp01((f - (dur - 6)) / 6);
  const breathe = Math.sin(t * 2.6);

  const FLOOR = 610; // bench legs reach this
  const bodyY = 422 + breathe * 2;
  const shoulder: V = [335, bodyY];
  const hip: V = [585, bodyY];
  const head: V = [258, 392 + breathe];
  const neck: V = [292, bodyY - 4];
  // legs lie along the pad, feet drooping off the end
  const kneeA: V = [690, bodyY];
  const footA: V = [782, bodyY + 62 + breathe];
  const kneeB: V = [684, bodyY + 4];
  const footB: V = [772, bodyY + 78 + breathe];
  // one arm dangles off the side of the bench
  const sway = Math.sin(t * 1.6) * 8;
  const elbowD: V = [343 + sway * 0.4, 505];
  const handD: V = [350 + sway, 590];

  const sw = 11;
  const stroke = "url(#sChrome)";

  return (
    <svg
      width={1080}
      height={700}
      viewBox="0 0 1080 700"
      style={{
        overflow: "visible",
        opacity: enter * (1 - out),
        transform: `translateY(${(1 - enter) * 40}px)`,
      }}
    >
      <defs>
        <linearGradient id="sChrome" gradientUnits="userSpaceOnUse" x1="0" y1="300" x2="0" y2="620">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.6" stopColor="#d3d3da" />
          <stop offset="1" stopColor="#8a8a93" />
        </linearGradient>
        <linearGradient id="sPad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a4a51" />
          <stop offset="1" stopColor="#141416" />
        </linearGradient>
        <linearGradient id="sFloor" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <filter id="sg" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect x={40} y={FLOOR - 1} width={1000} height={10} fill="#000" opacity={0.5} />
      <rect x={40} y={FLOOR + 2} width={1000} height={4} fill="url(#sFloor)" filter="url(#sg)" />

      {/* dark outline under everything so white lines read on bright footage */}
      <g stroke="#050506" strokeOpacity={0.8} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <rect x={180} y={430} width={590} height={44} rx={20} strokeWidth={14} />
        <path d="M255 474V610M695 474V610M215 610H295M655 610H735M255 540H695" strokeWidth={17} />
        <g strokeWidth={21}>
          <path d={line([hip, kneeB, footB])} />
          <path d={line([hip, kneeA, footA])} />
          <path d={line([hip, shoulder, neck])} />
          <path d={line([[shoulder[0] + 4, shoulder[1] + 4], elbowD, handD])} />
        </g>
        <circle cx={head[0]} cy={head[1]} r={31} strokeWidth={14} />
      </g>

      {/* flat bench */}
      <g filter="url(#sg)">
        <rect x={180} y={430} width={590} height={44} rx={20} fill="url(#sPad)" stroke="#d9d9de" strokeWidth={4} />
        <path d="M255 474V610M695 474V610M215 610H295M655 610H735M255 540H695" stroke={C.mist} strokeWidth={9} strokeLinecap="round" fill="none" />
      </g>

      {/* figure */}
      <g filter="url(#sg)" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d={line([hip, kneeB, footB])} opacity={0.6} />
        <path d={line([hip, kneeA, footA])} />
        <path d={line([hip, shoulder, neck])} />
        <path d={line([[shoulder[0] + 4, shoulder[1] + 4], elbowD, handD])} />
        <circle cx={head[0]} cy={head[1]} r={31} fill="#0a0a0c" />
      </g>
      {/* closed eyes + snoring mouth */}
      <g stroke="#fff" strokeWidth={4.5} strokeLinecap="round" fill="none">
        <path d={`M${head[0] - 19} ${head[1] - 5}q7 7 14 0`} />
        <path d={`M${head[0] + 3} ${head[1] - 5}q7 7 14 0`} />
      </g>
      <ellipse cx={head[0] + 2} cy={head[1] + 15} rx={6 + (breathe + 1) * 2.2} ry={5 + (breathe + 1) * 2.8} fill="#fff" opacity={0.9} />

      {/* Z's drifting up from the mouth */}
      {[0, 1, 2].map((i) => {
        const p = (((t * 1.15 + i / 3) % 1) + 1) % 1;
        const x = 290 + p * 190 + Math.sin(p * 8 + i) * 12;
        const y = 360 - p * 250;
        const size = 38 + p * 62;
        return (
          <text
            key={i}
            x={x}
            y={y}
            fontFamily={DISPLAY}
            fontWeight={700}
            fontSize={size}
            fill="url(#sChrome)"
            stroke="#050506"
            strokeWidth={9}
            strokeLinejoin="round"
            paintOrder="stroke"
            opacity={Math.sin(p * Math.PI) * 0.95}
            filter="url(#sg)"
            transform={`rotate(${-8 + p * 14} ${x} ${y})`}
          >
            Z
          </text>
        );
      })}
    </svg>
  );
};
