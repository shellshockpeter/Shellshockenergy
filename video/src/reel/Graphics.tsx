import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { UI } from "../fonts";
import { SANS } from "../fonts";
import { MarkerCircle, MarkerHighlight, MarkerLine, MarkerStrike, MarkerUnderline, MarkerX } from "./Marker";
import { ROWS, TOTAL } from "./numbers";
import { BLACK, Brand, GOLD, GOLD_DEEP, Gold, Kicker, PAPER, Panel, RED, Sans, Slam, WHITE, clamp, eo, fadeOut, hash } from "./kit";

const Abs: React.FC<{ top: number; children: React.ReactNode; gap?: number }> = ({ top, children, gap = 0 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", flexDirection: "column", alignItems: "center", gap }}>{children}</div>
);
const Rel: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: "relative", display: "inline-block", ...style }}>{children}</div>
);

/** Numbered pill ("1  Number one"): soft glass chip with a gold index. */
const Pill: React.FC<{ n: string; label: string; size?: number }> = ({ n, label, size = 34 }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: size * 0.45, padding: `${size * 0.28}px ${size * 0.7}px ${size * 0.28}px ${size * 0.32}px`, borderRadius: 999, background: "rgba(24,24,27,.82)", border: "1.5px solid rgba(255,255,255,.16)" }}>
    <span style={{ width: size * 1.35, height: size * 1.35, borderRadius: "50%", background: "linear-gradient(135deg,#FFB700,#FFD466)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
      <span style={{ fontFamily: UI, fontWeight: 700, fontSize: size * 0.9, color: "#111", lineHeight: 1 }}>{n}</span>
    </span>
    <span style={{ fontFamily: UI, fontWeight: 600, fontSize: size, color: "rgba(255,255,255,.9)", letterSpacing: 0.2 }}>{label}</span>
  </div>
);

type Seg = { t: string; gold?: boolean; num?: boolean; mark?: "strike" | "underline" | "circle"; markAt?: number; dim?: boolean; size?: number };
/** Editorial title: clean white sans with gold italic accent words; each line rises in on its own delay. */
const Title: React.FC<{ lines: { segs: Seg[]; at?: number; size?: number }[]; top: number; dur: number; gap?: number; pill?: React.ReactNode }> = ({ lines, top, dur, gap = 10, pill }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: fadeOut(f, dur, 6) }}>
      <Abs top={top} gap={gap}>
        {pill && <Slam>{pill}</Slam>}
        {lines.map((ln, i) => (
          <Slam key={i} delay={ln.at ?? i * 6 + (pill ? 4 : 0)}>
            <div style={{ display: "flex", gap: (ln.size ?? 100) * 0.22, alignItems: "baseline", justifyContent: "center" }}>
              {ln.segs.map((s, j) => {
                const size = s.size ?? ln.size ?? 100;
                const el = s.gold ? <Gold size={size} num={s.num}>{s.t}</Gold> : <Sans size={size} num={s.num} color={s.dim ? "rgba(255,255,255,.6)" : WHITE}>{s.t}</Sans>;
                if (!s.mark) return <React.Fragment key={j}>{el}</React.Fragment>;
                return (
                  <Rel key={j}>
                    {el}
                    {s.mark === "strike" && <MarkerStrike at={s.markAt ?? 0} width={size * 0.11} />}
                    {s.mark === "underline" && <MarkerUnderline at={s.markAt ?? 0} width={size * 0.08} />}
                    {s.mark === "circle" && <MarkerCircle at={s.markAt ?? 0} />}
                  </Rel>
                );
              })}
            </div>
          </Slam>
        ))}
      </Abs>
    </div>
  );
};

// ================= BEHIND-THE-SPEAKER layer (kept above y~560 so the head never covers it) =================

export const HookBack: React.FC<{ swapAt: number; dur: number }> = ({ swapAt, dur }) =>
  <>
    <Sequence0 until={swapAt}>
      <Title top={270} dur={swapAt} lines={[{ segs: [{ t: "3", gold: true, num: true, size: 210 }, { t: "things", size: 110 }], size: 110 }, { segs: [{ t: "that separate good from", size: 62, dim: true }, { t: "great", gold: true, size: 70 }], size: 62 }]} />
    </Sequence0>
    <Sequence0 from={swapAt} until={dur}>
      <Title top={270} dur={dur - swapAt} lines={[{ segs: [{ t: "#3", gold: true, num: true, size: 210 }, { t: "will shock", size: 100 }, { t: "you", gold: true, size: 110 }], size: 100 }]} />
    </Sequence0>
  </>;

/** Shows children only between two local frames (and restarts local time at `from`). */
import { Sequence } from "remotion";
const Sequence0: React.FC<{ from?: number; until: number; children: React.ReactNode }> = ({ from = 0, until, children }) => (
  <Sequence from={from} durationInFrames={Math.max(1, until - from)} layout="none">{children}</Sequence>
);

export const TasteWord: React.FC<{ dur: number }> = ({ dur }) => (
  <Title top={290} dur={dur} gap={0} pill={<Pill n="1" label="Number one" />} lines={[{ segs: [{ t: "Taste", gold: true, size: 250 }] }]} />
);

/** "Tastes bad doesn't mean good results" with the red marker through BAD. */
export const TasteEquation: React.FC<{ badAt: number; dur: number; neqAt: number; goodAt: number }> = ({ badAt, dur, neqAt, goodAt }) => (
  <Title
    top={260} dur={dur} gap={6}
    lines={[
      { segs: [{ t: "Tastes", size: 104 }, { t: "bad", size: 104, mark: "strike", markAt: badAt }], at: 0 },
      { segs: [{ t: "doesn't mean", size: 58, dim: true }], at: neqAt },
      { segs: [{ t: "good", gold: true, size: 112 }, { t: "results", size: 104 }], at: goodAt },
    ]}
  />
);

/** The Tropical Blitz tub slides in from the right on a clean card. */
export const TubCard: React.FC<{ pineAt: number; dur: number }> = ({ pineAt, dur }) => {
  const f = useCurrentFrame();
  const k = eo(f / 16);
  const out = clamp((f - (dur - 6)) / 6);
  return (
    <div style={{ position: "absolute", left: 520, top: 250, opacity: (1 - out) * clamp(f / 4), transform: `translateX(${(1 - k) * 520}px)` }}>
      <div style={{ width: 500, background: "#F4F1E8", padding: 10, borderRadius: 26, boxShadow: "0 30px 70px rgba(0,0,0,.6)", border: "1.5px solid rgba(255,255,255,.2)" }}>
        <Img src={staticFile("tropical-blitz.png")} style={{ width: 480, height: 600, objectFit: "cover", objectPosition: "50% 55%", display: "block", borderRadius: 18 }} />
      </div>
      <div style={{ marginTop: 18, display: "flex", justifyContent: "center", opacity: clamp((f - pineAt) / 8), transform: `translateY(${(1 - eo((f - pineAt) / 10)) * 14}px)` }}>
        <Pill n="•" label="Pineapple · Mango" size={30} />
      </div>
    </div>
  );
};

export const BlendWord: React.FC<{ awayAt: number; dur: number; subAt?: number; index?: boolean }> = ({ awayAt, dur, subAt = 9999, index = true }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: fadeOut(f, dur, 6) }}>
      <Abs top={260} gap={2}>
        {index && <Slam><Pill n="2" label="Number two" /></Slam>}
        <Slam delay={4}><Sans size={104}>Proprietary</Sans></Slam>
        <Slam delay={8}><Gold size={196}>blends</Gold></Slam>
        <div style={{ height: 70, opacity: clamp((f - subAt) / 8), marginTop: 6 }}>
          <Rel><Sans size={54} color="rgba(255,255,255,.75)">hiding underdosed labels</Sans>{f >= subAt + 14 && <MarkerUnderline at={subAt + 14} width={6} />}</Rel>
        </div>
      </Abs>
      {f >= awayAt && <div style={{ position: "absolute", left: 120, width: 840, top: 340, height: 330 }}><MarkerX at={awayAt} width={20} /></div>}
    </div>
  );
};

export const ReHookBack: React.FC<{ nootAt: number; dur: number }> = ({ nootAt, dur }) => (
  <>
    <Sequence0 until={nootAt}>
      <Title top={290} dur={nootAt} gap={0} pill={<Pill n="3" label="Number three" />} lines={[{ segs: [{ t: "the most important", size: 84 }], at: 6 }, { segs: [{ t: "thing", gold: true, size: 96 }], at: 10 }]} />
    </Sequence0>
    <Sequence0 from={nootAt} until={dur}>
      <Title top={290} dur={dur - nootAt} gap={0} pill={<Pill n="3" label="Number three" />} lines={[{ segs: [{ t: "Nootropics", gold: true, size: 190, mark: "underline", markAt: 12 }], at: 4 }]} />
    </Sequence0>
  </>
);

export const RepsBack: React.FC<{ loseAt: number; dur: number }> = ({ loseAt, dur }) => {
  const f = useCurrentFrame();
  const lost = f >= loseAt;
  const rep = 1 + Math.floor(Math.min(f, loseAt) / 9);
  const g = lost && hash(Math.floor(f / 2)) > 0.6 ? (hash(f) - 0.5) * 14 : 0;
  const q = lost ? ["?", "?", "?", "?"][Math.floor(f / 3) % 4] : null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 290, display: "flex", justifyContent: "center", transform: `translateX(${g}px)`, opacity: fadeOut(f, dur, 6) }}>
      <Slam>
        <Panel w={980} h={340}>
          <div style={{ position: "absolute", left: 48, top: 38 }}><Kicker size={26}>{lost ? "Tracking lost" : "Set tracker"}</Kicker></div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 118, display: "flex", justifyContent: "center" }}>
            <Rel>
              <div style={{ display: "flex", gap: 90, alignItems: "baseline" }}>
                <span style={{ display: "inline-flex", gap: 26, alignItems: "baseline" }}><Sans size={86}>Set</Sans><Gold size={150} num>{q ?? 3}</Gold></span>
                <span style={{ display: "inline-flex", gap: 26, alignItems: "baseline" }}><Sans size={86}>Rep</Sans><Gold size={150} num>{q ?? rep}</Gold></span>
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
            <text x={W * 0.9} y={H + (big ? 78 : 62)} textAnchor="end" fontFamily={UI} fontWeight={700} fontSize={big ? 70 : 52} fill={WHITE}>30 min</text>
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


/** Nootropics reveal: total + numbered rows; values come from ONE place (numbers.ts). */
export const StackBack: React.FC<{ totalAt: number; rowAt: number[]; circleAt: number; dur: number }> = ({ totalAt, rowAt, circleAt, dur }) => {
  const f = useCurrentFrame();
  const count = Math.round(TOTAL * eo((f - totalAt) / 24));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", opacity: fadeOut(f, dur, 6) }}>
      <Slam>
        <Panel w={980} h={470}>
          <div style={{ position: "absolute", left: 48, top: 30 }}><Kicker size={24}>Nootropics</Kicker></div>
          <div style={{ position: "absolute", left: 48, top: 84, display: "flex", alignItems: "baseline", gap: 18 }}>
            <Rel>
              <Gold size={112} num>{f < totalAt ? "0" : count.toLocaleString("en-US")}</Gold>
              {f >= circleAt && <MarkerCircle at={circleAt} pos={{ left: "-6%", width: "112%", top: "-8%", height: "116%" }} />}
            </Rel>
            <Sans size={50} color="rgba(255,255,255,.8)">mg</Sans>
            <div style={{ marginLeft: 30, alignSelf: "center", opacity: eo((f - totalAt - 44) / 10), transform: `translateY(${(1 - eo((f - totalAt - 44) / 10)) * 10}px)` }}>
              <Rel><Sans size={30} color="rgba(255,255,255,.8)">i guess it was</Sans><br /><Rel><Sans size={30} color="rgba(255,255,255,.8)">more than i thought</Sans>{f >= totalAt + 56 && <MarkerUnderline at={totalAt + 56} width={5} />}</Rel></Rel>
            </div>
          </div>
          {ROWS.map((r, i) => {
            const k = eo((f - rowAt[i]) / 10);
            const last = i === ROWS.length - 1;
            return (
              <div key={r.name} style={{ position: "absolute", left: 36, right: 36, top: 214 + i * 64, height: 56, borderRadius: 999, background: last ? "linear-gradient(90deg,rgba(255,183,0,.2),rgba(255,212,102,.08))" : "rgba(255,255,255,.07)", border: `1.5px solid ${last ? "rgba(255,212,102,.55)" : "rgba(255,255,255,.12)"}`, opacity: k, transform: `translateY(${(1 - k) * 22}px)`, display: "flex", alignItems: "center", paddingLeft: 10, paddingRight: 28 }}>
                <span style={{ width: 40, height: 40, borderRadius: "50%", background: "linear-gradient(135deg,#FFB700,#FFD466)", display: "inline-flex", alignItems: "center", justifyContent: "center", marginRight: 18 }}>
                  <span style={{ fontFamily: UI, fontWeight: 700, fontSize: 24, color: "#111" }}>{i + 1}</span>
                </span>
                <Sans size={34}>{r.name}</Sans>
                {r.tag && <span style={{ marginLeft: 16 }}><Kicker size={15} color="rgba(255,255,255,.55)">{r.tag}</Kicker></span>}
                <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "baseline", gap: 8 }}>
                  <Gold size={36} num>{r.mg.toLocaleString("en-US")}</Gold><Sans size={22} color="rgba(255,255,255,.65)">mg</Sans>
                </span>
              </div>
            );
          })}
        </Panel>
      </Slam>
    </div>
  );
};

/** Free-standing editorial headline line(s) for the in-between beats. */
export const Headline: React.FC<{ top: number; dur: number; lines: { segs: Seg[]; at?: number; size?: number }[]; pill?: React.ReactNode }> = (p) => <Title {...p} />;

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
        <MarkerHighlight at={markAt + 2} pad={34} opacity={0.97}><Sans size={124} upper>Underdosed</Sans></MarkerHighlight>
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
            <div style={{ position: "absolute", left: 52, top: 46 }}><Kicker size={30}>Energy</Kicker></div>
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
