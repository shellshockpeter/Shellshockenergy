// Frame data for the Shell Shock tier list overlay.
// Source of truth = the cue sheet. NEVER retime by eye: change numbers only
// if the cue sheet (or tier-timeline.json) changes.

export const FPS = 30;
export const TOTAL_FRAMES = 4451;
export const W = 1080;
export const H = 1920;

export const TIERS = ["S", "A", "B", "C", "D", "E", "F"] as const;
export type Tier = (typeof TIERS)[number];

// Flat colours sampled from the reference tier-list image.
export const TIER_COLOR: Record<Tier, string> = {
  S: "#E05534",
  A: "#F2AA48",
  B: "#F7CF51",
  C: "#50AB64",
  D: "#4597F7",
  E: "#8C4BF6",
  F: "#E856F7",
};
// Letter colour on each flat tile (reference image: dark on A/B, white elsewhere)
export const TIER_LETTER: Record<Tier, string> = {
  S: "#fff", A: "#2a2a2a", B: "#2a2a2a", C: "#fff", D: "#fff", E: "#fff", F: "#fff",
};

// Row-border flare colours at the slam (S gold, A amber, B lime, F red)
export const FLARE_COLOR: Record<Tier, string> = {
  S: "#FFD25A",
  A: "#FF9F1C",
  B: "#C6F432",
  C: "#35E0B0",
  D: "#4DA3FF",
  E: "#8B7BFF",
  F: "#FF3B4E",
};

// Rows that are visible but dimmed + empty for the whole video.
export const DIMMED_TIERS: Tier[] = ["C", "D", "E"];

export type IngId =
  | "creatine"
  | "caffeine"
  | "alphagpc"
  | "betaalanine"
  | "tyrosine"
  | "tongkat";

export type Ingredient = {
  id: IngId;
  name: string; // card title
  short: string; // chip label
  tier: Tier;
  dose?: string;
  // cue frames
  fullStart: number; // card pops in (hold spot)
  cornerStart: number; // card leaves the hold spot (becomes the ON DECK chip)
  launch: number; // card launches toward its row
  slam: number; // card lands (exact)
  deck: boolean; // sits as ON DECK chip in the header while chart is corner
  ghost?: {
    start: number; // ghost flies from chip, hovers over B
    slideUp: number; // ghost slides up to A
    vibrateStart: number;
    vibrateEnd: number; // vibration stops, card drifts back down toward B
  };
};

export const INGREDIENTS: Ingredient[] = [
  {
    id: "creatine",
    name: "Creatine Monohydrate",
    short: "Creatine",
    tier: "F",
    fullStart: 146,
    cornerStart: 183,
    launch: 301,
    slam: 311,
    deck: true,
  },
  {
    id: "caffeine",
    name: "Caffeine",
    short: "Caffeine",
    tier: "S",
    fullStart: 681,
    cornerStart: 795,
    launch: 683,
    slam: 693,
    deck: false,
  },
  {
    id: "alphagpc",
    name: "Alpha GPC",
    short: "Alpha GPC",
    tier: "S",
    dose: "600mg",
    fullStart: 1489,
    cornerStart: 1530,
    launch: 1496,
    slam: 1506,
    deck: false,
  },
  {
    id: "betaalanine",
    name: "Beta-Alanine",
    short: "Beta-Alanine",
    tier: "B",
    dose: "3.2g",
    fullStart: 2108,
    cornerStart: 2179,
    launch: 2675,
    slam: 2685,
    deck: true,
    ghost: {
      start: 2276,
      slideUp: 2337,
      vibrateStart: 2557,
      vibrateEnd: 2604,
    },
  },
  {
    id: "tyrosine",
    name: "L-Tyrosine",
    short: "L-Tyrosine",
    tier: "A",
    dose: "2,000mg",
    fullStart: 2791,
    cornerStart: 2895,
    launch: 2868,
    slam: 2878,
    deck: false,
  },
  {
    id: "tongkat",
    name: "Tongkat Ali",
    short: "Tongkat Ali",
    tier: "B",
    dose: "300mg",
    fullStart: 3428,
    cornerStart: 3517,
    launch: 3453,
    slam: 3463,
    deck: false,
  },
];

export const ING_BY_ID = Object.fromEntries(
  INGREDIENTS.map((i) => [i.id, i]),
) as Record<IngId, Ingredient>;

// Index of an ingredient within its row, by slam order (max 2 chips shown).
export const slotIndex = (ing: Ingredient): number =>
  INGREDIENTS.filter((o) => o.tier === ing.tier && o.slam < ing.slam).length;

// HOOK (Creatine fake-out)
export const HOOK = {
  chartIn: 18,
  reject: 108,
  glitchFrames: 6,
};

// Slam FX timings
export const FX = {
  launchLead: 10,
  settle: 8,
  burst: 12,
  ring: 6,
  sparks: 10,
  shake: 4,
  rowFlare: 20,
  chipAt: 8, // card shrinks into chip at slam+8
  chipDur: 6,
};

// The chart is ALWAYS on screen, pinned near the top of the video.
// CHART_TOP keeps it clear of the Instagram Reels header ("Friends / For you"):
// Meta's safe zone is the top ~14% of the frame (270px).
export const IG_TOP_SAFE = 270;
export const CHART_TOP = IG_TOP_SAFE;
export const CHART = { x: 0, y: CHART_TOP, w: W, h: 512 };

// Debug zones (fractions)
export const FACE_ZONE = {
  x: W * 0.46,
  y: H * 0.27,
  w: W * (0.75 - 0.46),
  h: H * 0.26,
};
export const TUB_ZONE = { x: W * 0.3, y: H * 0.76, w: W * 0.4, h: H * 0.19 };
