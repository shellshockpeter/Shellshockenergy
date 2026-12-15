import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { BRAND } from "../fonts";
import { BG, Card, Chip, GlitchText, GOLD_SOLID, Heavy, Mono, NEON, RED, Slam, clamp, eo, hash } from "./kit";

const Abs: React.FC<{ top: number; children: React.ReactNode; gap?: number }> = ({ top, children, gap = 0 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", flexDirection: "column", alignItems: "center", gap }}>
    {children}
  </div>
);
const fadeOut = (f: number, dur: number, n = 6) => 1 - clamp((f - (dur - n)) / n);

// =============== BEHIND-THE-SPEAKER layer (big type + cards) ===============

export const HookBack: React.FC<{ swapAt: number; dur: number }> = ({ swapAt, dur }) => {
  const f = useCurrentFrame();
  const p = Math.max(0, f - swapAt);
  const pulse = 1 + 0.06 * Math.sin(p * 0.55) * Math.min(1, p / 8);
  return (
    <div style={{ opacity: fadeOut(f, dur) }}>
      {f < swapAt ? (
        <Abs top={400}>
          <Slam delay={4}>
            <div style={{ display: "flex", gap: 30, alignItems: "baseline" }}>
              <Heavy size={400} color={NEON} glow>3</Heavy>
              <Heavy size={250} gold>THINGS</Heavy>
            </div>
          </Slam>
        </Abs>
      ) : (
        <Abs top={235}>
          <Slam delay={swapAt}>
            <div style={{ transform: `scale(${pulse})` }}>
              <GlitchText text="#3" size={760} amount={clamp(p / 40) * 0.9 + 0.1} />
            </div>
          </Slam>
        </Abs>
      )}
    </div>
  );
};

/** #1: giant TASTE behind the head + equation cards. */
export const TasteWord: React.FC<{ dur: number }> = ({ dur }) => (
  <Abs top={455}>
    <Slam dur={dur}><Heavy size={430} gold>TASTE</Heavy></Slam>
  </Abs>
);

export const TasteEquation: React.FC<{ neqAt: number; goodAt: number; dur: number }> = ({ neqAt, goodAt, dur }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 262, display: "flex", justifyContent: "center", alignItems: "center", gap: 14 }}>
    <Slam dur={dur}>
      <Card w={440} h={250} border={RED}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Heavy size={104} color={RED} style={{ textAlign: "center", lineHeight: 1.0 }}>TASTES<br />BAD</Heavy>
        </div>
      </Card>
    </Slam>
    <Slam delay={neqAt} dur={dur - neqAt}><Heavy size={170} gold>≠</Heavy></Slam>
    <Slam delay={goodAt} dur={dur - goodAt}>
      <Card w={440} h={250}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Heavy size={104} color={NEON} glow style={{ textAlign: "center", lineHeight: 1.0 }}>GOOD<br />RESULTS</Heavy>
        </div>
      </Card>
    </Slam>
  </div>
);

export const FlavorCard: React.FC<{ dur: number }> = ({ dur }) => (
  <div style={{ position: "absolute", left: 520, top: 270 }}>
    <Slam dur={dur} rot={4}>
      <div style={{ width: 500, borderRadius: 30, overflow: "hidden", border: `5px solid ${NEON}`, boxShadow: `0 0 60px ${NEON}88`, background: "#fff" }}>
        <Img src={staticFile("tropical-blitz.png")} style={{ width: 500, height: 620, objectFit: "cover", objectPosition: "50% 55%", display: "block" }} />
      </div>
    </Slam>
  </div>
);

export const BlendWord: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: fadeOut(f, dur) }}>
      <Abs top={330}>
        <Slam><Heavy size={205} color="#fff" glow style={{ textShadow: "0 8px 0 rgba(0,0,0,.7)" }}>PROPRIETARY</Heavy></Slam>
        <Slam delay={4}><Heavy size={260} gold>BLENDS</Heavy></Slam>
      </Abs>
    </div>
  );
};

export const ReHookBack: React.FC<{ nootAt: number; dur: number }> = ({ nootAt, dur }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: fadeOut(f, dur) }}>
      {f < nootAt ? (
        <Abs top={235}>
          <Slam><GlitchText text="#3" size={760} amount={0.5 + 0.4 * Math.sin(f * 0.4) ** 2} seed={3} /></Slam>
        </Abs>
      ) : (
        <Abs top={450}>
          <Slam delay={nootAt}><GlitchText text="NOOTROPICS" size={218} amount={0.55} seed={7} /></Slam>
        </Abs>
      )}
    </div>
  );
};

export const RepsBack: React.FC<{ loseAt: number; dur: number }> = ({ loseAt, dur }) => {
  const f = useCurrentFrame();
  const lost = f >= loseAt;
  const rep = 1 + Math.floor(Math.min(f, loseAt) / 9);
  const g = lost && hash(Math.floor(f / 2)) > 0.55 ? (hash(f) - 0.5) * 30 : 0;
  const q = lost ? ["??", "##", "??", "—-"][Math.floor(f / 3) % 4] : null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 290, display: "flex", justifyContent: "center", transform: `translateX(${g}px)` }}>
      <Slam dur={dur}>
        <Card w={980} h={420} border={lost ? RED : NEON}>
          <div style={{ position: "absolute", left: 44, top: 34 }}>
            <Mono color={lost ? RED : NEON} size={40}>{lost ? "TRACKING LOST" : "LIVE · SET TRACKER"}</Mono>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 130, display: "flex", justifyContent: "center", gap: 54, alignItems: "baseline" }}>
            <Heavy size={210} color={lost ? RED : "#fff"} glow={lost}>SET {q ?? 3}</Heavy>
            <Heavy size={210} color={lost ? RED : NEON} glow>REP {q ?? rep}</Heavy>
          </div>
        </Card>
      </Slam>
    </div>
  );
};

const crashPts = (W: number, H: number, N = 90): [number, number][] => {
  const pts: [number, number][] = [];
  for (let i = 0; i <= N; i++) {
    const x = i / N;
    let y: number;
    if (x < 0.1) y = 0.5;
    else if (x < 0.3) y = 0.5 + 0.45 * eo((x - 0.1) / 0.2);
    else if (x < 0.62) y = 0.95 - 0.05 * Math.abs(Math.sin(x * 70));
    else if (x < 0.74) y = 0.95 - 1.15 * eo((x - 0.62) / 0.12);
    else y = -0.2;
    pts.push([x * W, H - clamp(y, -0.2, 1) * H * 0.85 - 12]);
  }
  return pts;
};
const fmt = (a: [number, number][]) => "M" + a.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L");

const CrashChart: React.FC<{ w: number; h: number; progress: number; crashed: boolean; markOn: boolean; big?: boolean }> = ({ w, h, progress, crashed, markOn, big }) => {
  const W = w - 100, H = h - 190;
  const N = 90;
  const pts = crashPts(W, H, N);
  const shown = pts.slice(0, Math.max(2, Math.floor(progress * pts.length)));
  const cut = Math.min(shown.length, Math.floor(0.62 * N) + 1);
  const dG = fmt(shown.slice(0, Math.max(2, cut)));
  const dR = shown.length > cut + 1 ? fmt(shown.slice(cut - 1)) : "";
  const sw = big ? 22 : 14;
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
      <g transform={`translate(50 ${big ? 150 : 120})`}>
        <line x1={0} x2={W} y1={H * 0.5} y2={H * 0.5} stroke="#333" strokeDasharray="8 10" strokeWidth={3} />
        <path d={dG} fill="none" stroke={NEON} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 16px ${NEON})` }} />
        {dR && <path d={dR} fill="none" stroke={RED} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 16px ${RED})` }} />}
        {markOn && (
          <g>
            <line x1={W * 0.88} x2={W * 0.88} y1={-20} y2={H + 10} stroke={GOLD_SOLID} strokeDasharray="12 8" strokeWidth={6} />
            <text x={W * 0.88 - 12} y={H + (big ? 70 : 56)} textAnchor="end" fontFamily={BRAND} fontSize={big ? 80 : 56} fill={GOLD_SOLID}>30 MIN</text>
          </g>
        )}
      </g>
      {crashed && <circle cx={50} cy={0} r={0} />}
    </svg>
  );
};

export const CrashBack: React.FC<{ crashAt: number; markAt: number; dur: number }> = ({ crashAt, markAt, dur }) => {
  const f = useCurrentFrame();
  const crashed = f >= crashAt;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 290, display: "flex", justifyContent: "center", opacity: fadeOut(f, dur, 4) }}>
      <Slam dur={dur}>
        <Card w={980} h={560} border={crashed ? RED : NEON}>
          <div style={{ position: "absolute", left: 44, top: 30 }}><Mono color="#d6d6d6" size={42}>ENERGY</Mono></div>
          <div style={{ position: "absolute", right: 40, top: 22 }}>
            {crashed ? <Chip tone="red" size={54}>CRASH</Chip> : <Chip tone="green" size={54}>STIMS</Chip>}
          </div>
          <CrashChart w={980} h={560} progress={clamp((f - 8) / (crashAt - 8 + 12))} crashed={crashed} markOn={f >= markAt} />
        </Card>
      </Slam>
    </div>
  );
};

export const StackBack: React.FC<{ rowAt: [number, number, number]; dur: number }> = ({ rowAt, dur }) => {
  const f = useCurrentFrame();
  const names = ["ALPHA GPC", "LION'S MANE", "CORDYCEPS"];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 262, display: "flex", justifyContent: "center", opacity: fadeOut(f, dur, 5) }}>
      <Slam dur={dur}>
        <Card w={980} h={600}>
          <div style={{ position: "absolute", left: 44, top: 34 }}><Heavy size={96} gold>NOOTROPICS</Heavy></div>
          {names.map((n, i) => {
            const k = eo((f - rowAt[i]) / 10);
            return (
              <div key={n} style={{ position: "absolute", left: 44, right: 44, top: 170 + i * 138, height: 118, opacity: k, transform: `translateX(${(1 - k) * -90}px)` }}>
                <div style={{ position: "absolute", inset: 0, borderRadius: 18, background: "#151515", border: "3px solid #2a2a2a" }} />
                <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${100 * k}%`, borderRadius: 18, background: `linear-gradient(90deg,${NEON}66,${NEON}22)` }} />
                <div style={{ position: "absolute", left: 26, top: 0, bottom: 0, display: "flex", alignItems: "center" }}><Heavy size={74}>{n}</Heavy></div>
                <div style={{ position: "absolute", right: 26, top: 0, bottom: 0, display: "flex", alignItems: "center" }}><Heavy size={74} color={NEON} glow>600 MG</Heavy></div>
              </div>
            );
          })}
        </Card>
      </Slam>
    </div>
  );
};

// =============== FRONT layer (takeovers, stamps, chips, end card) ===============

export const TasteChips: React.FC<{ pineAt: number; mangoAt: number; dur: number }> = ({ pineAt, mangoAt, dur }) => (
  <div style={{ position: "absolute", left: 520, top: 925, width: 500, display: "flex", gap: 14, justifyContent: "center" }}>
    <Slam delay={pineAt} dur={dur - pineAt}><Chip tone="gold" size={50}>PINEAPPLE</Chip></Slam>
    <Slam delay={mangoAt} dur={dur - mangoAt}><Chip tone="gold" size={50}>MANGO</Chip></Slam>
  </div>
);

export const StayAway: React.FC<{ dur: number }> = ({ dur }) => (
  <Abs top={262}><Slam dur={dur}><Chip tone="red" size={80}>STAY AWAY</Chip></Slam></Abs>
);

/** Takeover 1: label fills the frame, doses blacked out, UNDERDOSED slams across it. */
export const LabelTakeover: React.FC<{ hideAt: number; stampAt: number; dur: number }> = ({ hideAt, stampAt, dur }) => {
  const f = useCurrentFrame();
  const rows = ["INGREDIENT A", "INGREDIENT B", "INGREDIENT C", "INGREDIENT D", "INGREDIENT E", "INGREDIENT F"];
  const o = clamp(f / 4) * fadeOut(f, dur, 7);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <div style={{ position: "absolute", inset: 0, background: BG }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 255, display: "flex", justifyContent: "center" }}>
        <Slam delay={1}>
          <div style={{ width: 1000, height: 1000, background: "#f4f1e6", borderRadius: 20, border: "10px solid #111", padding: "26px 44px", boxShadow: `0 0 80px ${NEON}33` }}>
            <div style={{ fontFamily: BRAND, fontSize: 96, color: "#111", borderBottom: "12px solid #111", paddingBottom: 6 }}>SUPPLEMENT FACTS</div>
            <div style={{ fontFamily: BRAND, fontSize: 52, color: "#111", margin: "10px 0 6px" }}>PROPRIETARY BLEND</div>
            {rows.map((r, i) => {
              const k = eo((f - hideAt - i * 3) / 7);
              return (
                <div key={r} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: 102, borderBottom: "3px solid #999", fontFamily: BRAND, fontSize: 56, color: "#222" }}>
                  <span>{r}</span>
                  <span style={{ position: "relative", width: 360, height: 60 }}>
                    <span style={{ position: "absolute", right: 0, color: "#777" }}>— mg</span>
                    <span style={{ position: "absolute", right: 0, top: -12, height: 84, width: 360 * k, background: "#050505", borderRadius: 4 }} />
                  </span>
                </div>
              );
            })}
          </div>
        </Slam>
      </div>
      <Slam delay={stampAt} style={{ position: "absolute", left: -30, right: -30, top: 560, display: "flex", justifyContent: "center" }} rot={-10}>
        <div style={{ border: `16px solid ${RED}`, borderRadius: 18, padding: "0 30px", background: "rgba(244,241,230,.96)", boxShadow: `0 0 90px ${RED}99` }}>
          <Heavy size={228} color={RED}>UNDERDOSED</Heavy>
        </div>
      </Slam>
    </div>
  );
};

/** Takeover 2: the crash graph fills the frame. */
export const CrashTakeover: React.FC<{ crashAt: number; markAt: number; dur: number }> = ({ crashAt, markAt, dur }) => {
  const f = useCurrentFrame();
  const crashed = f >= crashAt;
  const o = clamp(f / 3) * fadeOut(f, dur, 7);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <div style={{ position: "absolute", inset: 0, background: BG }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 255, display: "flex", justifyContent: "center" }}>
        <Slam>
          <Card w={1010} h={980} border={crashed ? RED : NEON}>
            <div style={{ position: "absolute", left: 50, top: 40 }}><Mono color="#d6d6d6" size={56}>ENERGY</Mono></div>
            <div style={{ position: "absolute", right: 46, top: 28 }}>
              {crashed ? <Chip tone="red" size={90}>CRASH</Chip> : <Chip tone="green" size={90}>STIMS</Chip>}
            </div>
            <CrashChart w={1010} h={980} progress={clamp(0.62 + (f - 0) / 24 * 0.38) } crashed={crashed} markOn={f >= markAt} big />
          </Card>
        </Slam>
      </div>
    </div>
  );
};

/** End card: tub slams in + COMMENT SHELL SHOCK (unchanged). */
export const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0, background: BG, opacity: 0.9 * clamp(f / 5) }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center" }}>
        <Slam delay={2}>
          <div style={{ width: 460, borderRadius: 28, overflow: "hidden", border: `4px solid ${NEON}`, boxShadow: `0 0 60px ${NEON}88`, background: "#fff" }}>
            <Img src={staticFile("tub.png")} style={{ width: 460, display: "block" }} />
          </div>
        </Slam>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        <Slam delay={9}><Heavy size={104}>COMMENT</Heavy></Slam>
        <Slam delay={13}><GlitchText text="SHELL SHOCK" size={150} amount={0.35} seed={11} /></Slam>
      </div>
    </div>
  );
};
