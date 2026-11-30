import React, { createContext, useContext, useEffect, useState } from "react";
import { Img, staticFile, useDelayRender } from "remotion";
import { INGREDIENTS, IngId } from "./data";
import { DISPLAY } from "./fonts";

// Product photos live in public/ingredients/<id>.<png|jpg|jpeg|webp>
//   creatine, caffeine, alphagpc, betaalanine, tyrosine, tongkat
const EXTS = ["png", "jpg", "jpeg", "webp"];

export type ImageMap = Record<IngId, string | null>;
const empty = Object.fromEntries(INGREDIENTS.map((i) => [i.id, null])) as ImageMap;
export const ImagesCtx = createContext<ImageMap>(empty);

const probe = async (path: string) => {
  try {
    const r = await fetch(staticFile(path), { headers: { Range: "bytes=0-0" } });
    const type = r.headers.get("content-type") ?? "";
    return r.ok && type.startsWith("image");
  } catch {
    return false;
  }
};

/** Finds each ingredient's photo once. Missing photo → null (text placeholder, never a crash). */
export const useIngredientImages = (): ImageMap => {
  const { delayRender, continueRender } = useDelayRender();
  const [handle] = useState(() => delayRender("looking for ingredient photos"));
  const [map, setMap] = useState<ImageMap>(empty);
  useEffect(() => {
    let alive = true;
    (async () => {
      const out = { ...empty };
      for (const ing of INGREDIENTS) {
        for (const ext of EXTS) {
          const path = `ingredients/${ing.id}.${ext}`;
          if (await probe(path)) {
            out[ing.id] = staticFile(path);
            break;
          }
        }
      }
      if (alive) setMap(out);
      continueRender(handle);
    })();
    return () => {
      alive = false;
    };
  }, [continueRender, handle]);
  return map;
};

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
