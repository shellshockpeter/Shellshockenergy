import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import {
  FACE_ZONE,
  IG_TOP_SAFE,
  FLARE_COLOR,
  FX,
  HOOK,
  INGREDIENTS,
  ING_BY_ID,
  DIMMED_TIERS,
  TIERS,
  TIER_COLOR,
  TIER_LETTER,
  TUB_ZONE,
  slotIndex,
} from "./data";
import {
  Geo,
  HOLD,
  HOLD_SCALE,
  cardStateAt,
  chipAt,
  clamp,
  deckPillAt,
  easeIn,
  easeOut,
  geoAt,
  lerp,
  prog,
  rowCenterY,
  rowFlareAt,
  slotCenterX,
  targetOf,
} from "./geometry";
import { DISPLAY, SANS } from "./fonts";
import { GOLD, IngredientCard, OnDeckPill, OverflowChip, RowChip } from "./Card";
import { ImagesCtx, useIngredientImages } from "./images";
import { SlamGlow, SlamSparks, redTint } from "./Fx";

export type TierOverlayProps = { DEBUG?: boolean };

const FX_UNIT = 0.55; // burst/ring/spark size relative to the old full-screen chart

// ───────────────────────── tier row ─────────────────────────
const TierRow: React.FC<{ tier: (typeof TIERS)[number]; i: number; g: Geo; f: number }> = ({
  tier,
  i,
  g,
  f,
}) => {
  const dim = DIMMED_TIERS.includes(tier);
  const flare = rowFlareAt(tier, f);
  const fc = FLARE_COLOR[tier];
  const y = g.rowsTop + i * (g.rowH + g.gap);
  const chip = g.rowH - 8;
  const placed = INGREDIENTS.filter((ing) => ing.tier === tier)
    .map((ing) => ({ ing, a: chipAt(ing, f) }))
    .filter((c) => c.a > 0);
  return (
    <div
      style={{
        position: "absolute",
        left: g.rowX,
        top: y,
        width: g.rowW,
        height: g.rowH,
        background: "#363636",
        opacity: dim ? 0.45 : 1,
      }}
    >
      {/* flat tier tile */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: g.tileW,
          height: g.rowH,
          background: TIER_COLOR[tier],
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: DISPLAY,
          fontSize: g.rowH * 0.58,
          lineHeight: 1,
          color: TIER_LETTER[tier],
          paddingRight: g.rowH * 0.05,
        }}
      >
        {tier}
      </div>
      {placed.slice(0, 2).map(({ ing, a }) => (
        <div
          key={ing.id}
          style={{
            position: "absolute",
            left: slotCenterX(g, slotIndex(ing)) - g.rowX - chip / 2,
            top: 4,
          }}
        >
          <RowChip ing={ing} size={chip} appear={a} />
        </div>
      ))}
      {placed.length > 2 && (
        <div style={{ position: "absolute", right: 6, top: 4 }}>
          <OverflowChip n={placed.length - 2} size={chip} />
        </div>
      )}
      {flare > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            border: `3px solid ${fc}`,
            boxShadow: `0 0 18px ${fc}, inset 0 0 22px ${fc}88`,
            opacity: flare,
          }}
        />
      )}
    </div>
  );
};

// ───────────────────────── chart ─────────────────────────
const Chart: React.FC<{ g: Geo; f: number }> = ({ g, f }) => {
  const { rect } = g;
  // very subtle idle shimmer once the final stretch begins
  const sh = f >= 3517 ? ((f - 3517) % 240) / 240 : -1;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: rect.x,
          top: rect.y,
          width: rect.w,
          height: rect.h,
          background: "#1B1A1A",
          boxShadow: "0 6px 24px rgba(0,0,0,0.5)",
          overflow: "hidden",
        }}
      >
        {sh >= 0 && (
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              width: "22%",
              left: `${lerp(-30, 120, sh)}%`,
              background:
                "linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.05) 50%, rgba(255,255,255,0) 100%)",
              transform: "skewX(-18deg)",
            }}
          />
        )}
      </div>
      <div
        style={{
          position: "absolute",
          left: rect.x + g.pad + 4,
          top: rect.y + g.pad,
          height: g.headerH,
          display: "flex",
          alignItems: "center",
          fontFamily: DISPLAY,
          fontSize: 24,
          letterSpacing: 1,
          color: "#fff",
          whiteSpace: "nowrap",
        }}
      >
        INGREDIENT TIER LIST
      </div>
      {TIERS.map((tier, i) => (
        <TierRow key={tier} tier={tier} i={i} g={g} f={f} />
      ))}
      {INGREDIENTS.map((ing) => {
        const o = deckPillAt(ing, f);
        if (o <= 0) return null;
        return (
          <OnDeckPill
            key={ing.id}
            ing={ing}
            frame={f}
            cx={g.pill.cx}
            cy={g.pill.cy}
            w={g.pill.w}
            h={g.pill.h}
            opacity={o}
          />
        );
      })}
    </>
  );
};

// ───────────────────────── hook (creatine fake-out) ─────────────────────────
const SPLIT_R = "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0";
const SPLIT_G = "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0";
const SPLIT_B = "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0";

const HookCard: React.FC<{ g: Geo; f: number }> = ({ g, f }) => {
  const ing = ING_BY_ID.creatine;
  const land = HOOK.chartIn + 10;
  const vanish = HOOK.reject + HOOK.glitchFrames;
  if (f < HOOK.chartIn || f >= vanish) return null;
  const tgt = { x: slotCenterX(g, 0), y: rowCenterY(g, 0) };
  const sp = prog(f, HOOK.chartIn, 10);
  const at = (k: number) => easeIn(clamp(sp - k));
  const mk = (k: number) => ({
    x: lerp(HOLD.x, tgt.x, at(k)),
    y: lerp(HOLD.y, tgt.y, at(k)),
  });
  const main = mk(0);
  const base = lerp(HOLD_SCALE, g.landScale, easeIn(sp));
  const sc = base * (f >= land ? 1 + 0.18 * (1 - easeOut(prog(f, land, 6))) : 1);
  const glitching = f >= HOOK.reject;
  const gAge = f - HOOK.reject;
  const flash = glitching ? 0.5 * (1 - gAge / HOOK.glitchFrames) : 0;
  return (
    <>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <filter id="split-r"><feColorMatrix type="matrix" values={SPLIT_R} /></filter>
          <filter id="split-g"><feColorMatrix type="matrix" values={SPLIT_G} /></filter>
          <filter id="split-b"><feColorMatrix type="matrix" values={SPLIT_B} /></filter>
        </defs>
      </svg>
      {sp < 1 &&
        [3, 2, 1].map((k) => {
          const q = mk(k * 0.07);
          return (
            <div key={k} style={{ position: "absolute", inset: 0, opacity: 0.1 * (4 - k) }}>
              <IngredientCard ing={ing} frame={f} x={q.x} y={q.y} scale={base} />
            </div>
          );
        })}
      {!glitching && <IngredientCard ing={ing} frame={f} x={main.x} y={main.y} scale={sc} aura={1} />}
      {glitching && (
        <>
          {[
            { id: "split-r", dx: -8 },
            { id: "split-g", dx: 0 },
            { id: "split-b", dx: 8 },
            { id: "", dx: 0 },
          ].map((c, i) => {
            const slice = i === 3;
            const jx = slice ? (random(`gl-x-${f}`) - 0.5) * 36 : (random(`gl-j-${f}-${i}`) - 0.5) * 4;
            const a = random(`gl-a-${f}`) * 60;
            const b = 100 - a - (10 + random(`gl-b-${f}`) * 22);
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  inset: 0,
                  filter: c.id ? `url(#${c.id})` : undefined,
                  mixBlendMode: "screen",
                  clipPath: slice ? `inset(${a}% 0 ${b}% 0)` : undefined,
                  opacity: 1 - (gAge / (HOOK.glitchFrames + 1)) * 0.8,
                }}
              >
                <IngredientCard
                  ing={ing}
                  frame={f}
                  x={main.x + c.dx * (1 + gAge * 0.35) + jx}
                  y={main.y}
                  scale={sc}
                />
              </div>
            );
          })}
          <div
            style={{
              position: "absolute",
              left: g.rect.x,
              top: g.rect.y,
              width: g.rect.w,
              height: g.rect.h,
              background: `rgba(255,40,60,${flash})`,
              mixBlendMode: "screen",
            }}
          />
        </>
      )}
    </>
  );
};

// ───────────────────────── debug zones ─────────────────────────
const overlapOf = (
  a: { x: number; y: number; w: number; h: number },
  b: { x: number; y: number; w: number; h: number },
) => {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0.5 && h > 0.5 ? { w, h } : null;
};

const Debug: React.FC<{ g: Geo; f: number }> = ({ g, f }) => {
  const ov = overlapOf(g.rect, FACE_ZONE);
  const box = (r: { x: number; y: number; w: number; h: number }, c: string, label: string) => (
    <div
      style={{
        position: "absolute",
        left: r.x,
        top: r.y,
        width: r.w,
        height: r.h,
        border: `2px dashed ${c}`,
        background: `${c}14`,
        color: c,
        fontFamily: SANS,
        fontWeight: 700,
        fontSize: 22,
        padding: 6,
        boxSizing: "border-box",
      }}
    >
      {label}
    </div>
  );
  return (
    <>
      {box({ x: 0, y: 0, w: 1080, h: IG_TOP_SAFE }, "#FFC94A", "INSTAGRAM REELS HEADER (keep clear)")}
      {box(FACE_ZONE, "#00E5FF", "FACE ZONE")}
      {box(TUB_ZONE, "#FF4DFF", "PRODUCT TUB ZONE")}
      <div
        style={{
          position: "absolute",
          left: 20,
          bottom: 20,
          fontFamily: SANS,
          fontWeight: 700,
          fontSize: 24,
          color: ov ? "#FF4D4D" : "#7CFF7C",
          background: "rgba(0,0,0,0.55)",
          padding: "6px 12px",
        }}
      >
        f{f} · chart {Math.round(g.rect.w)}×{Math.round(g.rect.h)} ·{" "}
        {ov ? `OVERLAPS FACE ZONE by ${Math.round(ov.w)}×${Math.round(ov.h)}px` : "clear of face zone"}
      </div>
    </>
  );
};

// ───────────────────────── composition ─────────────────────────
export const TierOverlay: React.FC<TierOverlayProps> = ({ DEBUG = false }) => {
  const f = useCurrentFrame();
  const g = geoAt(f);
  const images = useIngredientImages();

  return (
    <ImagesCtx.Provider value={images}>
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Chart g={g} f={f} />

        {/* slam burst + ring (behind cards) */}
        {INGREDIENTS.map((ing) => {
          const age = f - ing.slam;
          if (age < 0 || age >= FX.rowFlare) return null;
          const t = targetOf(g, ing);
          return <SlamGlow key={`g-${ing.id}`} ing={ing} age={age} cx={t.x} cy={t.y} u={FX_UNIT} />;
        })}
        {f >= HOOK.chartIn + 10 && f < HOOK.chartIn + 10 + FX.burst && (
          <SlamGlow
            ing={ING_BY_ID.creatine}
            age={f - (HOOK.chartIn + 10)}
            cx={slotCenterX(g, 0)}
            cy={rowCenterY(g, 0)}
            u={FX_UNIT}
            intensity={0.55}
          />
        )}

        {/* F-tier red tint over the chart */}
        {INGREDIENTS.filter((i) => i.tier === "F").map((ing) => {
          const a = redTint(f - ing.slam);
          return a > 0 ? (
            <div
              key={`t-${ing.id}`}
              style={{
                position: "absolute",
                left: g.rect.x,
                top: g.rect.y,
                width: g.rect.w,
                height: g.rect.h,
                background: `rgba(255,40,60,${a})`,
                mixBlendMode: "screen",
              }}
            />
          ) : null;
        })}

        {/* hook */}
        <HookCard g={g} f={f} />

        {/* ingredient cards */}
        {INGREDIENTS.map((ing) => {
          const s = cardStateAt(ing, f, g);
          if (!s) return null;
          return (
            <IngredientCard
              key={ing.id}
              ing={ing}
              frame={f}
              x={s.x + s.vib.x}
              y={s.y + s.vib.y}
              scale={s.scale}
              opacity={s.opacity}
              aura={s.aura}
              ghost={s.ghost}
            />
          );
        })}

        {/* sparks / cracks (above cards) */}
        {INGREDIENTS.map((ing) => {
          const age = f - ing.slam;
          if (age < 0 || age >= FX.sparks + 1) return null;
          const t = targetOf(g, ing);
          return (
            <SlamSparks
              key={`s-${ing.id}`}
              ing={ing}
              age={age}
              cx={t.x}
              cy={t.y}
              u={FX_UNIT}
              f={ing.tier === "F"}
              rowW={g.rowW}
              rowH={g.rowH}
            />
          );
        })}

        {DEBUG && <Debug g={g} f={f} />}
      </AbsoluteFill>
    </ImagesCtx.Provider>
  );
};
void GOLD;
