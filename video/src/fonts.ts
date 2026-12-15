import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const DISPLAY = "Orbitron";
export const MONO = "JetBrains Mono";

loadFont({
  family: DISPLAY,
  url: staticFile("fonts/Orbitron-700.woff2"),
  weight: "700",
});
loadFont({
  family: MONO,
  url: staticFile("fonts/JetBrainsMono-400.woff2"),
  weight: "400",
});

export const BRAND = "Anton";
loadFont({
  family: BRAND,
  url: staticFile("fonts/Anton.woff2"),
  weight: "400",
});
