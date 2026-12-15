import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { BRAND } from "../fonts";
import { BG, Card, Chip, GlitchText, GOLD_SOLID, Heavy, Mono, NEON, RED, Slam, clamp, eo, hash } from "./kit";

const Center: React.FC<{ top: number; children: React.ReactNode }> = ({ top, children }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
    {children}
  </div>
);

/** 0:00-~5s  "3 THINGS" slams, then "#3" pulses + glitches. `swapAt` = local frame of the swap. */
export const HookGraphic: React.FC<{ swapAt: number; dur: number }> = ({ swapAt, dur }) => {
  const f = useCurrentFrame();
  const after = f >= swapAt;
  const p = Math.max(0, f - swapAt);
  const pulse = 1 + 0.07 * Math.sin(p * 0.55) * Math.min(1, p / 8);
  const amount = clamp(p / 40) * 0.9 + 0.1;
  const out = clamp((f - (dur - 6)) / 6);
  return (
    <div style={{ opacity: 1 - out }}>
      {!after && (
        <Center top={290}>
          <Slam delay={6}>
            <div style={{ display: "flex", gap: 26, alignItems: "baseline" }}>
              <Heavy size={250} color={NEON} glow>3</Heavy>
              <Heavy size={190} gold>THINGS</Heavy>
            </div>
          </Slam>
        </Center>
      )}
      {after && (
        <Center top={250}>
          <Slam delay={swapAt}>
            <div style={{ transform: `scale(${pulse})` }}>
              <GlitchText text="#3" size={340} amount={amount} />
            </div>
          </Slam>
        </Center>
      )}
    </div>
  );
};

/** #1 chip + "TASTES BAD ≠ GOOD RESULTS" equation. */
export const TasteLabel: React.FC<{ dur: number }> = ({ dur }) => (
  <Center top={262}>
    <Slam dur={dur}><Chip>#1 · TASTE</Chip></Slam>
  </Center>
);

export const TasteEquation: React.FC<{ neqAt: number; goodAt: number; dur: number }> = ({ neqAt, goodAt, dur }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 350, display: "flex", justifyContent: "center", alignItems: "center", gap: 20 }}>
    <Slam dur={dur}>
      <Card w={360} h={180} border={RED}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Heavy size={62} color={RED} style={{ textAlign: "center", lineHeight: 1.05 }}>TASTES<br />BAD</Heavy>
        </div>
      </Card>
    </Slam>
    <Slam delay={neqAt} dur={dur - neqAt}>
      <Heavy size={130} gold>≠</Heavy>
    </Slam>
    <Slam delay={goodAt} dur={dur - goodAt}>
      <Card w={360} h={180}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Heavy size={62} color={NEON} glow style={{ textAlign: "center", lineHeight: 1.05 }}>GOOD<br />RESULTS</Heavy>
        </div>
      </Card>
    </Slam>
  </div>
);

/** Flavor card: can image + PINEAPPLE / MANGO chips. */
export const FlavorCard: React.FC<{ pineAt: number; mangoAt: number; dur: number }> = ({ pineAt, mangoAt, dur }) => (
  <div style={{ position: "absolute", left: 705, top: 272 }}>
    <Slam dur={dur} rot={4}>
      <div style={{ width: 330, borderRadius: 24, overflow: "hidden", border: `3px solid ${NEON}`, boxShadow: `0 0 34px ${NEON}77`, background: "#fff" }}>
        <Img src={staticFile("tropical-blitz.png")} style={{ width: 330, height: 260, objectFit: "cover", objectPosition: "50% 62%", display: "block" }} />
      </div>
    </Slam>
    <div style={{ display: "flex", gap: 12, marginTop: 12, justifyContent: "center" }}>
      <Slam delay={pineAt} dur={dur - pineAt}><Chip tone="gold" size={34}>PINEAPPLE</Chip></Slam>
      <Slam delay={mangoAt} dur={dur - mangoAt}><Chip tone="gold" size={34}>MANGO</Chip></Slam>
    </div>
  </div>
);

/** #2 chip + supplement label with doses blacked out + UNDERDOSED stamp. */
export const BlendGraphic: React.FC<{ hideAt: number; stampAt: number; awayAt: number; dur: number }> = ({ hideAt, stampAt, awayAt, dur }) => {
  const f = useCurrentFrame();
  const rows = ["INGREDIENT A", "INGREDIENT B", "INGREDIENT C", "INGREDIENT D"];
  const out = clamp((f - (dur - 6)) / 6);
  return (
    <div style={{ opacity: 1 - out }}>
      <Center top={262}>
        {f >= awayAt ? (
          <Slam delay={awayAt}><Chip tone="red">PROPRIETARY BLEND? STAY AWAY</Chip></Slam>
        ) : (
          <Slam><Chip>#2 · PROPRIETARY BLENDS</Chip></Slam>
        )}
      </Center>
      <div style={{ position: "absolute", left: 190, top: 346 }}>
        <Slam delay={4}>
          <div style={{ width: 700, height: 244, background: "#f4f1e6", borderRadius: 14, border: "6px solid #111", padding: "8px 24px", boxShadow: "0 18px 40px rgba(0,0,0,.6)", position: "relative" }}>
            <div style={{ fontFamily: BRAND, fontSize: 36, color: "#111", borderBottom: "6px solid #111", paddingBottom: 2 }}>SUPPLEMENT FACTS</div>
            {rows.map((r, i) => {
              const k = eo((f - hideAt - i * 4) / 8);
              return (
                <div key={r} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: 40, borderBottom: "2px solid #999", fontFamily: BRAND, fontSize: 26, color: "#222" }}>
                  <span>{r}</span>
                  <span style={{ position: "relative", width: 190, height: 26 }}>
                    <span style={{ position: "absolute", right: 0, color: "#777" }}>— mg</span>
                    <span style={{ position: "absolute", right: 0, top: 0, height: 26, width: 190 * k, background: "#050505", borderRadius: 3 }} />
                  </span>
                </div>
              );
            })}
          </div>
        </Slam>
        <Slam delay={stampAt} style={{ position: "absolute", left: 100, top: 96 }} rot={-9}>
          <div style={{ border: `9px solid ${RED}`, borderRadius: 12, padding: "2px 22px", background: "rgba(244,241,230,.94)" }}>
            <Heavy size={84} color={RED}>UNDERDOSED</Heavy>
          </div>
        </Slam>
      </div>
    </div>
  );
};

/** Re-hook: giant #3 + THE SHOCKER, then NOOTROPICS. */
export const ReHook: React.FC<{ nootAt: number; dur: number }> = ({ nootAt, dur }) => {
  const f = useCurrentFrame();
  const out = clamp((f - (dur - 6)) / 6);
  const noot = f >= nootAt;
  return (
    <div style={{ opacity: 1 - out }}>
      {!noot ? (
        <Center top={250}>
          <Slam><GlitchText text="#3" size={330} amount={0.5 + 0.4 * Math.sin(f * 0.4) ** 2} seed={3} /></Slam>
          <Slam delay={5}><Chip tone="gold">THE SHOCKER</Chip></Slam>
        </Center>
      ) : (
        <Center top={330}>
          <Slam delay={nootAt}><GlitchText text="NOOTROPICS" size={150} amount={0.5} seed={7} /></Slam>
        </Center>
      )}
    </div>
  );
};

/** Lose track of sets / reps: HUD counter glitches out. */
export const RepsGraphic: React.FC<{ loseAt: number; dur: number }> = ({ loseAt, dur }) => {
  const f = useCurrentFrame();
  const lost = f >= loseAt;
  const rep = 1 + Math.floor(Math.min(f, loseAt) / 9);
  const g = lost && hash(Math.floor(f / 2)) > 0.55 ? (hash(f) - 0.5) * 22 : 0;
  const q = lost ? ["??", "##", "??", "—-"][Math.floor(f / 3) % 4] : null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 290, display: "flex", justifyContent: "center", transform: `translateX(${g}px)` }}>
      <Slam dur={dur}>
        <Card w={760} h={250} border={lost ? RED : NEON}>
          <div style={{ position: "absolute", left: 36, top: 26 }}><Mono color={lost ? RED : NEON} size={28}>{lost ? "TRACKING LOST" : "LIVE · SET TRACKER"}</Mono></div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 78, display: "flex", justifyContent: "center", gap: 36, alignItems: "baseline" }}>
            <Heavy size={104} color={lost ? RED : "#fff"} glow={lost}>SET {q ?? 3}</Heavy>
            <Heavy size={104} color={lost ? RED : NEON} glow>REP {q ?? rep}</Heavy>
          </div>
        </Card>
      </Slam>
    </div>
  );
};

/** Energy: spike, then crash; 30 MIN marker. */
export const CrashGraphic: React.FC<{ crashAt: number; markAt: number; dur: number }> = ({ crashAt, markAt, dur }) => {
  const f = useCurrentFrame();
  const W = 700, H = 170;
  const pts: [number, number][] = [];
  const N = 90;
  for (let i = 0; i <= N; i++) {
    const x = i / N;
    let y: number;
    if (x < 0.1) y = 0.5;
    else if (x < 0.3) y = 0.5 + 0.45 * eo((x - 0.1) / 0.2);
    else if (x < 0.62) y = 0.95 - 0.05 * Math.abs(Math.sin(x * 70));
    else if (x < 0.74) y = 0.95 - 1.15 * eo((x - 0.62) / 0.12);
    else y = -0.2;
    pts.push([x * W, H - clamp(y, -0.2, 1) * H * 0.85 - 12 + (y < 0 ? 0 : 0)]);
  }
  const progress = clamp((f - 8) / (crashAt - 8 + 12));
  const shown = pts.slice(0, Math.max(2, Math.floor(progress * pts.length)));
  const crashed = f >= crashAt;
  const cut = Math.min(shown.length, Math.floor(0.62 * N) + 1);
  const fmt = (a: [number, number][]) => "M" + a.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L");
  const dG = fmt(shown.slice(0, Math.max(2, cut)));
  const dR = shown.length > cut + 1 ? fmt(shown.slice(cut - 1)) : "";
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 270, display: "flex", justifyContent: "center" }}>
      <Slam dur={dur}>
        <Card w={800} h={300} border={crashed ? RED : NEON}>
          <div style={{ position: "absolute", left: 32, top: 18 }}><Mono color="#cfcfcf" size={26}>ENERGY</Mono></div>
          <div style={{ position: "absolute", right: 30, top: 14 }}>
            {crashed ? <Chip tone="red" size={32}>CRASH</Chip> : <Chip tone="green" size={32}>STIMS</Chip>}
          </div>
          <svg width={800} height={300} style={{ position: "absolute", left: 0, top: 0 }}>
            <g transform="translate(50 70)">
              <line x1={0} x2={W} y1={H * 0.5} y2={H * 0.5} stroke="#333" strokeDasharray="6 8" strokeWidth={2} />
              <path d={dG} fill="none" stroke={NEON} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 10px ${NEON})` }} />
              {dR && <path d={dR} fill="none" stroke={RED} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 10px ${RED})` }} />}
              {f >= markAt && (
                <g>
                  <line x1={W * 0.88} x2={W * 0.88} y1={-10} y2={H + 6} stroke={GOLD_SOLID} strokeDasharray="8 6" strokeWidth={4} />
                  <text x={W * 0.88 - 8} y={H + 34} textAnchor="end" fontFamily={BRAND} fontSize={34} fill={GOLD_SOLID}>30 MIN</text>
                </g>
              )}
            </g>
          </svg>
        </Card>
      </Slam>
    </div>
  );
};

/** 2,800 MG stack with three 600 MG rows. */
export const StackGraphic: React.FC<{ totalAt: number; rowAt: [number, number, number]; dur: number }> = ({ totalAt, rowAt, dur }) => {
  const f = useCurrentFrame();
  const count = Math.round(2800 * eo((f - totalAt) / 24));
  const names = ["ALPHA GPC", "LION'S MANE", "CORDYCEPS"];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 255, display: "flex", justifyContent: "center" }}>
      <Slam dur={dur}>
        <Card w={900} h={330}>
          <div style={{ position: "absolute", left: 36, top: 22, display: "flex", alignItems: "baseline", gap: 16 }}>
            <Heavy size={104} color={NEON} glow>{f < totalAt ? "0" : count.toLocaleString("en-US")}</Heavy>
            <Heavy size={46} gold>MG NOOTROPICS</Heavy>
          </div>
          {names.map((n, i) => {
            const k = eo((f - rowAt[i]) / 10);
            return (
              <div key={n} style={{ position: "absolute", left: 36, right: 36, top: 140 + i * 62, height: 52, opacity: k, transform: `translateX(${(1 - k) * -60}px)` }}>
                <div style={{ position: "absolute", inset: 0, borderRadius: 10, background: "#161616", border: "2px solid #2a2a2a" }} />
                <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${100 * k * 0.9}%`, borderRadius: 10, background: `linear-gradient(90deg,${NEON}55,${NEON}22)` }} />
                <div style={{ position: "absolute", left: 18, top: 0, bottom: 0, display: "flex", alignItems: "center" }}><Heavy size={34}>{n}</Heavy></div>
                <div style={{ position: "absolute", right: 18, top: 0, bottom: 0, display: "flex", alignItems: "center" }}><Heavy size={34} color={NEON}>600 MG</Heavy></div>
              </div>
            );
          })}
        </Card>
      </Slam>
    </div>
  );
};

/** End card: tub slams in + COMMENT SHELL SHOCK. */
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
