import React from "react";
import { Ingredient } from "./data";
import { CARD_H, CARD_W } from "./geometry";
import { DISPLAY, SANS } from "./fonts";
import { IngredientImage } from "./images";

export const GOLD = "#FFC94A";
const PLATE = "#f3f3f1";

export const FDA_TEXT =
  "*These statements have not been evaluated by the FDA. This product is not intended to diagnose, treat, cure, or prevent any disease.";

type CardProps = {
  ing: Ingredient;
  frame: number;
  x: number;
  y: number;
  scale: number;
  opacity?: number;
  aura?: number;
  ghost?: boolean;
  glass?: boolean; // kept for the glitch copies (flat style: no difference)
};

/** Ingredient card = the product photo on a light plate (+ dose chip). */
export const IngredientCard: React.FC<CardProps> = ({
  ing,
  frame,
  x,
  y,
  scale,
  opacity = 1,
  aura = 0,
  ghost = false,
}) => {
  const pulse = 0.75 + 0.25 * Math.sin(frame / 4);
  const tongkat = ing.id === "tongkat";
  return (
    <div
      style={{
        position: "absolute",
        left: x - CARD_W / 2,
        top: y - CARD_H / 2,
        width: CARD_W,
        height: CARD_H,
        transform: `scale(${scale})`,
        transformOrigin: "50% 50%",
        opacity,
      }}
    >
      {aura > 0 && (
        <div
          style={{
            position: "absolute",
            inset: -8,
            borderRadius: 26,
            background: GOLD,
            opacity: 0.4 * pulse * aura,
            filter: "blur(20px)",
          }}
        />
      )}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: PLATE,
          borderRadius: 16,
          padding: 12,
          boxSizing: "border-box",
          boxShadow: "0 6px 22px rgba(0,0,0,0.45)",
          outline: ghost ? `3px dashed ${GOLD}` : "3px solid #1b1a1a",
          outlineOffset: ghost ? 3 : -1,
          overflow: "hidden",
        }}
      >
        <IngredientImage id={ing.id} short={ing.short} />
      </div>
      {tongkat && (
        <div
          style={{
            position: "absolute",
            top: -15,
            left: "50%",
            transform: "translateX(-50%)",
            fontFamily: DISPLAY,
            fontSize: 26,
            letterSpacing: 2,
            color: "#10210f",
            background: "#46FF7A",
            padding: "2px 16px",
            borderRadius: 999,
            whiteSpace: "nowrap",
          }}
        >
          VITALITY
        </div>
      )}
      {ing.dose && (
        <div
          style={{
            position: "absolute",
            bottom: -18,
            left: "50%",
            transform: "translateX(-50%)",
            fontFamily: SANS,
            fontWeight: 700,
            fontSize: 28,
            color: "#1a1400",
            background: `linear-gradient(180deg, #FFE08A, ${GOLD})`,
            padding: "4px 18px",
            borderRadius: 999,
            whiteSpace: "nowrap",
            boxShadow: "0 3px 10px rgba(0,0,0,0.4)",
          }}
        >
          {ing.dose}
        </div>
      )}
      {tongkat && (
        <div
          style={{
            position: "absolute",
            top: CARD_H + 30,
            left: -40,
            width: CARD_W + 80,
            fontFamily: SANS,
            fontWeight: 700,
            fontSize: 11,
            lineHeight: 1.25,
            color: "rgba(255,255,255,0.85)",
            background: "rgba(0,0,0,0.6)",
            padding: "5px 8px",
            borderRadius: 6,
          }}
        >
          {FDA_TEXT}
        </div>
      )}
    </div>
  );
};

// ───────────── row chip: the same photo, small, inside the tier row ─────────────
export const RowChip: React.FC<{
  ing: Ingredient;
  size: number;
  appear: number;
}> = ({ ing, size, appear }) => (
  <div
    style={{
      width: size,
      height: size,
      background: PLATE,
      borderRadius: 6,
      padding: 3,
      boxSizing: "border-box",
      opacity: appear,
      transform: `scale(${0.7 + 0.3 * appear})`,
      boxShadow: "0 2px 6px rgba(0,0,0,0.5)",
    }}
  >
    <IngredientImage id={ing.id} short="" />
  </div>
);

export const OverflowChip: React.FC<{ n: number; size: number }> = ({ n, size }) => (
  <div
    style={{
      height: size,
      minWidth: size,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: DISPLAY,
      fontSize: size * 0.5,
      color: GOLD,
      background: "#222",
      borderRadius: 6,
    }}
  >
    +{n}
  </div>
);

// ───────────── ON DECK pill (in the chart header) ─────────────
export const OnDeckPill: React.FC<{
  ing: Ingredient;
  frame: number;
  cx: number;
  cy: number;
  w: number;
  h: number;
  opacity: number;
}> = ({ ing, frame, cx, cy, w, h, opacity }) => {
  const pulse = 0.5 + 0.5 * Math.sin(frame / 4.5);
  return (
    <div
      style={{
        position: "absolute",
        left: cx - w / 2,
        top: cy - h / 2,
        width: w,
        height: h,
        opacity,
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "0 8px 0 4px",
        boxSizing: "border-box",
        background: "#2a2a2a",
        borderRadius: 8,
        border: `2px solid ${GOLD}`,
        boxShadow: `0 0 ${6 + 12 * pulse}px rgba(255,201,74,${0.35 + 0.4 * pulse})`,
      }}
    >
      <div
        style={{
          height: h - 8,
          width: h - 8,
          background: PLATE,
          borderRadius: 4,
          padding: 2,
          boxSizing: "border-box",
        }}
      >
        <IngredientImage id={ing.id} short="" />
      </div>
      <div
        style={{
          fontFamily: DISPLAY,
          fontSize: 17,
          letterSpacing: 2,
          color: GOLD,
          opacity: 0.75 + 0.25 * pulse,
          whiteSpace: "nowrap",
        }}
      >
        ON DECK
      </div>
    </div>
  );
};
