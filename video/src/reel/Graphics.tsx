import React from "react";
import { Img, staticFile, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SANS } from "../fonts";
import { MarkerCircle, MarkerHighlight, MarkerLine, MarkerStrike, MarkerUnderline, MarkerX } from "./Marker";
import { BLACK, Brand, GOLD, GOLD_DEEP, Gold, Kicker, PAPER, Panel, RED, Sans, Slam, WHITE, clamp, eo, fadeOut, hash } from "./kit";

const Abs: React.FC<{ top: number; children: React.ReactNode; gap?: number }> = ({ top, children, gap = 0 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", flexDirection: "column", alignItems: "center", gap }}>{children}</div>
);
const Rel: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: "relative", display: "inline-block", ...style }}>{children}</div>
);

// ================= BEHIND-THE-SPEAKER layer =================

export const HookBack: React.FC<{ swapAt: number; dur: number }> = ({ swapAt, dur }) => {
  const f = useCurrentFrame();
  const p = Math.max(0, f - swapAt);
  const pulse = 1 + 0.05 * Math.sin(p * 0.5) * Math.min(1, p / 8);
  const jx = p > 4 && hash(Math.floor(f / 2)) > 0.8 ? (hash(f) - 0.5) * 18 : 0; // subtle stutter, no colour split
  return (
    <div style={{ opacity: fadeOut(f, dur) }}>
      {f < swapAt ? (
        <Abs top={290}>
          <Slam delay={4}>
            <div style={{ display: "flex", gap: 24, alignItems: "baseline" }}>
              <Gold size={300}>3</Gold>
              <Gold size={150}>Things</Gold>
            </div>
          </Slam>
        </Abs>
      ) : (
        <Abs top={250}>
          <Slam delay={swapAt}>
            <div style={{ transform: `scale(${pulse}) translateX(${jx}px)` }}><Gold size={600}>#3</Gold></div>
          </Slam>
        </Abs>
      )}
    </div>
  );
};

export const TasteWord: React.FC<{ dur: number }> = ({ dur }) => (
  <Abs top={400}><Slam dur={dur}><Gold size={250}>Taste</Gold></Slam></Abs>
);

/** "Tastes bad ≠ good results" with the red marker through BAD. */
export const TasteEquation: React.FC<{ badAt: number; dur: number; neqAt: number; goodAt: number }> = ({ badAt, dur, neqAt, goodAt }) => (
  <Abs top={275} gap={2}>
    <Slam dur={dur}>
      <div style={{ display: "flex", gap: 24, alignItems: "baseline" }}>
        <Sans size={124}>Tastes</Sans>
        <Rel><Sans size={124}>Bad</Sans><MarkerStrike at={badAt} width={13} /></Rel>
      </div>
    </Slam>
    <Slam delay={neqAt} dur={dur - neqAt}><Gold size={130} sans>≠</Gold></Slam>
    <Slam delay={goodAt} dur={dur - goodAt}><Sans size={124}>Good Results</Sans></Slam>
  </Abs>
);

/** The Tropical Blitz tub enters from the right. */
export const TubCard: React.FC<{ pineAt: number; dur: number }> = ({ pineAt, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = spring({ frame: f, fps, config: { damping: 11, stiffness: 150, mass: 0.8 } });
  const out = clamp((f - (dur - 6)) / 6);
  return (
    <div style={{ position: "absolute", left: 500, top: 262, opacity: (1 - out) * clamp(f / 3), transform: `translateX(${(1 - k) * 640}px) rotate(${3 - 3 * k}deg)` }}>
      <div style={{ width: 520, background: PAPER, padding: 12, borderRadius: 4, boxShadow: "0 30px 60px rgba(0,0,0,.6)" }}>
        <Img src={staticFile("tropical-blitz.png")} style={{ width: 496, height: 620, objectFit: "cover", objectPosition: "50% 55%", display: "block" }} />
      </div>
      <div style={{ marginTop: 18, textAlign: "center", opacity: clamp((f - pineAt) / 6) }}>
        <Kicker size={30} color={GOLD}>Pineapple · Mango</Kicker>
      </div>
    </div>
  );
};

export const BlendWord: React.FC<{ awayAt: number; dur: number }> = ({ awayAt, dur }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: fadeOut(f, dur) }}>
      <Abs top={300}>
        <Rel>
          <Abs top={0} gap={0}>
            <Slam><Gold size={118}>Proprietary</Gold></Slam>
            <Slam delay={4}><Gold size={205}>Blends</Gold></Slam>
          </Abs>
          <div style={{ width: 960, height: 400 }} />
          <div style={{ position: "absolute", inset: 0, opacity: f >= awayAt ? 1 : 0 }}>
            {f >= awayAt && <div style={{ position: "absolute", left: 90, right: 90, top: 10, bottom: 10 }}><MarkerX at={awayAt} width={20} /></div>}
          </div>
        </Rel>
      </Abs>
    </div>
  );
};

export const ReHookBack: React.FC<{ nootAt: number; dur: number }> = ({ nootAt, dur }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: fadeOut(f, dur) }}>
      {f < nootAt ? (
        <Abs top={250}><Slam><div style={{ transform: `scale(${1 + 0.04 * Math.sin(f * 0.45)})` }}><Gold size={600}>#3</Gold></div></Slam></Abs>
      ) : (
        <Abs top={430}>
          <Slam delay={nootAt}>
            <Rel><Gold size={126}>Nootropics</Gold><MarkerUnderline at={nootAt + 10} width={10} /></Rel>
          </Slam>
        </Abs>
      )}
    </div>
  );
};

export const RepsBack: React.FC<{ loseAt: number; dur: number }> = ({ loseAt, dur }) => {
  const f = useCurrentFrame();
  const lost = f >= loseAt;
  const rep = 1 + Math.floor(Math.min(f, loseAt) / 9);
  const g = lost && hash(Math.floor(f / 2)) > 0.6 ? (hash(f) - 0.5) * 22 : 0;
  const q = lost ? ["??", "##", "??", "—-"][Math.floor(f / 3) % 4] : null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 290, display: "flex", justifyContent: "center", transform: `translateX(${g}px)` }}>
      <Slam dur={dur}>
        <Panel w={980} h={380}>
          <div style={{ position: "absolute", left: 48, top: 40 }}><Kicker size={30}>{lost ? "Tracking lost" : "Set tracker"}</Kicker></div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 130, display: "flex", justifyContent: "center", gap: 60, alignItems: "baseline" }}>
            <Rel>
              <div style={{ display: "flex", gap: 56, alignItems: "baseline" }}>
                <span><Sans size={120}>Set </Sans><Gold size={160}>{q ?? 3}</Gold></span>
                <span><Sans size={120}>Rep </Sans><Gold size={160}>{q ?? rep}</Gold></span>
              </div>
              {lost && <MarkerCircle at={loseAt + 6} />}
            </Rel>
          </div>
        </Panel>
      </Slam>
    </div>
  );
};

// ----- crash chart (shared) -----
const crashPts = (W: number, H: number, N = 90): [number, number][] => {
  const pts: [number, number][] = [];
  for (let i = 0; i <= N; i++) {
    const x = i / N;
    let y: number;
    if (x < 0.1) y = 0.5;
    else if (x < 0.3) y = 0.5 + 0.45 * eo((x - 0.1) / 0.2);
    else if (x < 0.62) y = 0.95 - 0.04 * Math.abs(Math.sin(x * 70));
    else if (x < 0.74) y = 0.95 - 1.15 * eo((x - 0.62) / 0.12);
    else y = -0.2;
    pts.push([x * W, H - clamp(y, -0.2, 1) * H * 0.85 - 12]);
  }
  return pts;
};
const fmt = (a: [number, number][]) => "M" + a.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L");

const CrashChart: React.FC<{ w: number; h: number; progress: number; crashP: number; markAt: number | null; big?: boolean }> = ({ w, h, progress, crashP, markAt, big }) => {
  const f = useCurrentFrame();
  const W = w - 110, H = h - (big ? 300 : 210);
  const N = 90;
  const pts = crashPts(W, H, N);
  const i1 = Math.floor(0.1 * N), i2 = Math.floor(0.62 * N);
  const shown = pts.slice(0, Math.max(2, Math.floor(progress * pts.length)));
  const white = shown.slice(0, Math.min(shown.length, i1 + 1));
  const gold = shown.length > i1 + 1 ? shown.slice(i1, Math.min(shown.length, i2 + 1)) : [];
  const crash = pts.slice(i2, N + 1).map(([x, y], k) => [x + (hash(k * 3.3) - 0.5) * 8, y + (hash(k * 1.7) - 0.5) * 6] as [number, number]);
  const sw = big ? 16 : 11;
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
      <g transform={`translate(55 ${big ? 150 : 120})`}>
        <line x1={0} x2={W} y1={H * 0.5} y2={H * 0.5} stroke="rgba(255,255,255,.35)" strokeDasharray="4 10" strokeWidth={2} />
        <line x1={0} x2={0} y1={-10} y2={H + 4} stroke="rgba(255,255,255,.55)" strokeWidth={3} />
        <line x1={0} x2={W} y1={H + 4} y2={H + 4} stroke="rgba(255,255,255,.55)" strokeWidth={3} />
        <path d={fmt(white)} fill="none" stroke={WHITE} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        {gold.length > 1 && <path d={fmt(gold)} fill="none" stroke={GOLD} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />}
        {crashP > 0 && <MarkerLine d={fmt(crash)} progress={crashP} width={sw + 6} />}
        {markAt !== null && (
          <g>
            <text x={W * 0.9} y={H + (big ? 78 : 62)} textAnchor="end" fontFamily={SANS} fontWeight={800} fontSize={big ? 70 : 52} fill={WHITE}>30 MIN</text>
            {(() => {
              const p = eo((f - markAt) / 8);
              const cx = W * 0.9 - (big ? 118 : 88), cy = H + (big ? 78 : 62) - (big ? 24 : 18), rx = big ? 160 : 118, ry = big ? 52 : 40;
              const pts2 = Array.from({ length: 24 }, (_, i) => {
                const a = -2.4 + (i / 23) * (Math.PI * 2 + 0.9);
                return `${(cx + Math.cos(a) * (rx + i * 0.5 + (hash(i) - 0.5) * 6)).toFixed(1)} ${(cy + Math.sin(a) * (ry + (hash(i + 9) - 0.5) * 4)).toFixed(1)}`;
              });
              return <path d={"M" + pts2.join("L")} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} stroke={RED} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
            })()}
          </g>
        )}
      </g>
    </svg>
  );
};

export const CrashBack: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 290, display: "flex", justifyContent: "center", opacity: fadeOut(f, dur, 4) }}>
      <Slam dur={dur}>
        <Panel w={980} h={560}>
          <div style={{ position: "absolute", left: 48, top: 40 }}><Kicker size={30}>Energy</Kicker></div>
          <CrashChart w={980} h={560} progress={clamp((f - 8) / 66)} crashP={0} markAt={null} />
        </Panel>
      </Slam>
    </div>
  );
};

/** Reveal: the TRUE sum of the rows shown (3 x 600 = 1,800) + three rows stacking in. */
export const ROWS = [
  { name: "Alpha GPC", mg: 600 },
  { name: "Lion's Mane", mg: 600 },
  { name: "Cordyceps", mg: 600 },
];
export const REVEAL_TOTAL = ROWS.reduce((s, r) => s + r.mg, 0); // 1,800
export const FINAL_TOTAL = 3800; // 1,800 + 2,000 (spoken "twenty-eight hundred" was a math slip)

export const StackBack: React.FC<{ totalAt: number; rowAt: [number, number, number]; tyroAt: number; circleAt: number; dur: number }> = ({ totalAt, rowAt, tyroAt, circleAt, dur }) => {
  const f = useCurrentFrame();
  const count = Math.round(REVEAL_TOTAL * eo((f - totalAt) / 24) + (f >= tyroAt ? (FINAL_TOTAL - REVEAL_TOTAL) * eo((f - tyroAt - 2) / 22) : 0));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", opacity: fadeOut(f, dur, 5) }}>
      <Slam dur={dur}>
        <Panel w={980} h={486}>
          <div style={{ position: "absolute", left: 52, top: 30 }}><Kicker size={26}>Nootropics</Kicker></div>
          <div style={{ position: "absolute", left: 52, top: 66 }}>
            <Rel>
              <span style={{ display: "inline-flex", alignItems: "baseline", gap: 22 }}>
                <Rel>
                  <Gold size={120}>{f < totalAt ? "0" : count.toLocaleString("en-US")}</Gold>
                  {f >= circleAt && <MarkerCircle at={circleAt} pos={{ left: "-6%", width: "112%", top: "-4%", height: "108%" }} />}
                </Rel>
                <Sans size={52}>MG</Sans>
              </span>
            </Rel>
          </div>
          {(() => {
            const k = eo((f - tyroAt - 15) / 7);
            return (
              <div style={{ position: "absolute", left: 575, top: 62, width: 400, textAlign: "left", opacity: k, transform: `translateY(${(1 - k) * 14}px) rotate(-3deg)` }}>
                <Sans size={28}>
                  {"i guess it was"}<br />
                  <Rel><span style={{ display: "inline-block", marginRight: 0 }}>more</span><MarkerUnderline at={tyroAt + 21} width={7} /></Rel>
                  {" than i thought"}
                </Sans>
              </div>
            );
          })()}
          {ROWS.map((r, i) => {
            const k = eo((f - rowAt[i]) / 9);
            return (
              <div key={r.name} style={{ position: "absolute", left: 52, right: 52, top: 208 + i * 50, height: 50, opacity: k, transform: `translateX(${(1 - k) * -80}px)`, borderTop: "1.5px solid rgba(255,212,102,.55)" }}>
                <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, display: "flex", alignItems: "center" }}><Sans size={28}>{r.name}</Sans></div>
                <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, display: "flex", alignItems: "center", gap: 10 }}>
                  <Gold size={40}>{r.mg}</Gold><Sans size={26} color="rgba(255,255,255,.75)">MG</Sans>
                </div>
              </div>
            );
          })}
        {(() => {
            const s = Math.max(0, f - tyroAt);
            const k = f < tyroAt ? 0 : Math.min(1.12, 0.3 + eo(s / 7) * 0.82) - (s > 7 ? Math.min(0.12, (s - 7) / 40) : 0);
            return (
              <div style={{ position: "absolute", left: 40, right: 40, top: 364, height: 100, opacity: f < tyroAt ? 0 : 1, transform: `scale(${f < tyroAt ? 0.3 : k})`, transformOrigin: "50% 50%" }}>
                <div style={{ position: "absolute", inset: 0, borderTop: "2px solid #FFD466", borderBottom: "2px solid #FFD466", background: "#0B0B0B" }} />
                <div style={{ position: "absolute", left: 12, top: 6 }}><Gold size={58}>+2,000</Gold></div>
                <div style={{ position: "absolute", left: 300, top: 12, display: "flex", alignItems: "baseline", gap: 12 }}><Sans size={30} color="rgba(255,255,255,.75)">MG</Sans><Sans size={40}>L-TYROSINE</Sans></div>
                <div style={{ position: "absolute", left: 300, top: 60 }}><Kicker size={22}>Mood + Motivation</Kicker></div>
              </div>
            );
          })()}
          </Panel>
      </Slam>
    </div>
  );
};

// ================= FRONT layer (takeovers + end card) =================

const Rule: React.FC<{ h: number }> = ({ h }) => <div style={{ height: h, background: "#111", margin: "8px 0" }} />;

/** Takeover: Supplement Facts label, doses blacked out, marker circle on Proprietary Blend, UNDERDOSED on a red swipe. */
export const LabelTakeover: React.FC<{ hideAt: number; circleAt: number; markAt: number; dur: number }> = ({ hideAt, circleAt, markAt, dur }) => {
  const f = useCurrentFrame();
  const rows = ["Ingredient A", "Ingredient B", "Ingredient C", "Ingredient D", "Ingredient E"];
  const o = clamp(f / 4) * fadeOut(f, dur, 7);
  const ink = "#141414";
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <div style={{ position: "absolute", inset: 0, background: BLACK }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 262, display: "flex", justifyContent: "center" }}>
        <Slam delay={1}>
          <div style={{ width: 960, background: PAPER, padding: "26px 40px 22px", boxShadow: "0 30px 80px rgba(0,0,0,.7)", fontFamily: SANS, color: ink, borderRadius: 3 }}>
            <div style={{ fontWeight: 800, fontSize: 84, letterSpacing: -2, lineHeight: 1 }}>Supplement Facts</div>
            <Rule h={4} />
            <div style={{ fontWeight: 800, fontSize: 32 }}>Serving Size 1 Scoop</div>
            <div style={{ fontWeight: 800, fontSize: 32 }}>Servings Per Container 30</div>
            <Rule h={16} />
            <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: 28 }}><span>Amount Per Serving</span><span>% Daily Value</span></div>
            <Rule h={6} />
            <div style={{ position: "relative", height: 78, display: "flex", alignItems: "center", justifyContent: "space-between", fontWeight: 800, fontSize: 50 }}>
              <Rel><span>Proprietary Blend</span>{f >= circleAt && <MarkerCircle at={circleAt} width={11} />}</Rel>
              <span style={{ position: "relative", width: 250, height: 46 }}>
                <span style={{ position: "absolute", right: 0, color: "#777" }}>— mg</span>
                <span style={{ position: "absolute", right: 0, top: -2, height: 54, width: 250 * eo((f - hideAt) / 8), background: BLACK }} />
              </span>
            </div>
            {rows.map((r, i) => (
              <div key={r} style={{ height: 66, borderTop: "2px solid #888", display: "flex", alignItems: "center", justifyContent: "space-between", paddingLeft: 34, fontWeight: 800, fontSize: 38 }}>
                <span>{r}</span>
                <span style={{ position: "relative", width: 220, height: 40 }}>
                  <span style={{ position: "absolute", right: 0, color: "#888" }}>— mg</span>
                  <span style={{ position: "absolute", right: 0, top: -2, height: 46, width: 220 * eo((f - hideAt - 4 - i * 3) / 7), background: BLACK }} />
                </span>
              </div>
            ))}
            <Rule h={10} />
            <div style={{ fontWeight: 800, fontSize: 24, lineHeight: 1.3 }}>† Daily Value not established.<br />Other ingredients: natural and artificial flavors, citric acid.</div>
          </div>
        </Slam>
      </div>
      <Slam delay={markAt} style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center" }} rot={-6}>
        <MarkerHighlight at={markAt + 2} pad={34} opacity={0.97}><Sans size={124}>Underdosed</Sans></MarkerHighlight>
      </Slam>
    </div>
  );
};

/** Takeover: crash graph fills the frame. */
export const CrashTakeover: React.FC<{ crashAt: number; markAt: number; dur: number }> = ({ crashAt, markAt, dur }) => {
  const f = useCurrentFrame();
  const o = clamp(f / 3) * fadeOut(f, dur, 7);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <div style={{ position: "absolute", inset: 0, background: BLACK }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 262, display: "flex", justifyContent: "center" }}>
        <Slam>
          <Panel w={1000} h={960}>
            <div style={{ position: "absolute", left: 52, top: 46 }}><Kicker size={34}>Energy</Kicker></div>
            <CrashChart w={1000} h={960} progress={1} crashP={clamp((f - crashAt) / 12)} markAt={f >= markAt ? markAt : null} big />
          </Panel>
        </Slam>
      </div>
    </div>
  );
};

/** End card: black, tub, gold COMMENT, white SHELL SHOCK + red marker underline. */
export const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0, background: BLACK, opacity: clamp(f / 5) }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center" }}>
        <Slam delay={2}>
          <div style={{ width: 460, background: PAPER, padding: 10, borderRadius: 4, boxShadow: "0 30px 70px rgba(0,0,0,.7)" }}>
            <Img src={staticFile("tub.png")} style={{ width: 440, display: "block" }} />
          </div>
        </Slam>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <Slam delay={9}><Brand size={110} gold>Comment</Brand></Slam>
        <Slam delay={13}>
          <Rel><Brand size={158}>Shell Shock</Brand><MarkerUnderline at={22} width={12} /></Rel>
        </Slam>
      </div>
    </div>
  );
};

export { GOLD_DEEP };
