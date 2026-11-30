import React, { createContext, useContext, useMemo } from "react";
import { Img, getStaticFiles } from "remotion";
import { INGREDIENTS, IngId } from "./data";
import { DISPLAY } from "./fonts";

// Ingredient photos are found in public/ automatically:
//  1) a file named after the ingredient anywhere in public/ (e.g. public/ingredients/tongkat.png)
//     ids: creatine, caffeine, alphagpc, betaalanine, tyrosine, tongkat
//  2) otherwise the Mac screenshots you dropped in public/, matched by their timestamp.
//     To change which screenshot is which ingredient, edit this table (one line each).
const SCREENSHOT_TIME: Record<IngId, string> = {
  tongkat: "at 1.40.28",
  creatine: "at 1.41.23",
  betaalanine: "at 1.42.06",
  alphagpc: "at 1.42.48",
  caffeine: "at 1.43.48",
  tyrosine: "at 1.44",
};

const IMG = /\.(png|jpe?g|webp)$/i;
// Mac screenshot names use odd space characters; compare with all spaces normalised.
const norm = (s: string) => s.replace(/[\s  ]+/g, " ");

export type ImageMap = Record<IngId, string | null>;
const empty = Object.fromEntries(INGREDIENTS.map((i) => [i.id, null])) as ImageMap;
export const ImagesCtx = createContext<ImageMap>(empty);

export const useIngredientImages = (): ImageMap =>
  useMemo(() => {
    const files = getStaticFiles().filter((f) => IMG.test(f.name));
    const out = { ...empty };
    for (const ing of INGREDIENTS) {
      const byName = files.find(
        (f) => f.name.replace(/^.*\//, "").replace(IMG, "").toLowerCase() === ing.id,
      );
      const byTime = files.find(
        (f) =>
          norm(f.name).includes("Screenshot") &&
          norm(f.name).includes(SCREENSHOT_TIME[ing.id]),
      );
      out[ing.id] = (byName ?? byTime)?.src ?? null;
    }
    return out;
  }, []);

/** The ingredient's product photo, contained in its box (placeholder text if the file is missing). */
export const IngredientImage: React.FC<{ id: IngId; short: string }> = ({ id, short }) => {
  const url = useContext(ImagesCtx)[id];
  if (!url) {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          fontFamily: DISPLAY,
          fontSize: 22,
          color: "#333",
          textTransform: "uppercase",
        }}
      >
        {short}
      </div>
    );
  }
  return <Img src={url} style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }} />;
};
