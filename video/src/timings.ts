// All times are seconds in the source video. Edit these to re-sync.
// (Estimated from a rough offline transcript: nudge after a quick look.)
export const FPS = 30;
export const s = (sec: number) => Math.round(sec * FPS);

export const TIMINGS = {
  hook: { at: 0.1, dur: 4.3 },
  caffeine: { at: 11.7, dur: 4.2 }, // "330 mg of caffeine"
  synephrine: { at: 12.9, dur: 3.0 }, // "40 mg synephrine HCl"
  thermo: { at: 14.3, dur: 2.9 }, // "...to give you a thermogenic effect"
  alphaGpc: { at: 19.2, dur: 6.2 }, // "600 mg alpha GPC"
  lionsMane: { at: 21.0, dur: 4.4 }, // "600 mg organic lion's mane"
  cordyceps: { at: 22.7, dur: 2.7 }, // "600 mg organic cordyceps"
};

export const OVERLAY_SECONDS = 27;
export const SOURCE_FRAMES = 1792; // 59.73 s @ 30 fps
