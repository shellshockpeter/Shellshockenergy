/** Single source of truth for every nootropic number shown on screen. Edit here only. */
export const ROWS: { name: string; mg: number; tag?: string }[] = [
  { name: "Alpha GPC", mg: 600 },
  { name: "Lion's Mane", mg: 600 },
  { name: "Cordyceps", mg: 600 },
  { name: "L-Tyrosine", mg: 2000, tag: "Mood + motivation" }, // on screen only, not spoken
];
export const TOTAL = ROWS.reduce((s, r) => s + r.mg, 0); // 3,800
