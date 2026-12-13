// All times are seconds in the source video, taken from a word-level transcript
// of the audio (two independent models agreed). Edit to re-sync.
export const FPS = 30;
export const s = (sec: number) => Math.round(sec * FPS);

export const TIMINGS = {
  // Stick-figure hook: 2-second window. HOOK_SPEED compresses the 3 s animation.
  hook: { at: 4.0, dur: 2.0 },
  // "stop settling for GENERIC PRE-WORKOUT FORMULAS (7.0-9.1) that are NOT (9.4) fulfilling..."
  generic: { at: 6.9, dur: 3.1, xAt: 9.3 },
  // "leaving you TIRED" (10.8 - 11.6): sleeping stickman, 10-12 s
  sleep: { at: 10.0, dur: 2.0 },
  // "actually widen the distance in the gap between when you're TIRED (32.6) and
  // when you'll have more ENERGY (33.4)" - tired <-> energy timeline + curl stickman
  energy: { at: 30.0, dur: 4.4 },
  // "...twenty-eight hundred total milligrams of nootropics" (13.5 - 15.8 s)
  nootropics: { at: 13.4, dur: 3.9 },
  // "six hundred milligrams of alpha GPC" (six @ 18.3)
  alphaGpc: { at: 18.2, dur: 9.8 },
  // "six hundred milligrams of organic lion's mane" (six @ 20.4)
  lionsMane: { at: 20.3, dur: 7.7 },
  // "organic cordyceps (24.6) dosed at six hundred (25.9) milligrams"
  cordyceps: { at: 24.6, dur: 3.4, countAt: 25.8 },
  // "three hundred milligrams of Tonga Ali (Tongkat Ali)" (three @ 48.8)
  tongkat: { at: 48.8, dur: 3.7 },
};

// Not said anywhere in this cut's audio; kept as standalone stems.
export const STEM_DUR = { caffeine: 4.2, synephrine: 3.0, thermo: 2.9 };

export const HOOK_SPEED = 1.75;
export const OVERLAY_SECONDS = 53;
export const SOURCE_FRAMES = 1792; // 59.73 s @ 30 fps
