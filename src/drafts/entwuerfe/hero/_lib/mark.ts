// Geometrie des CS-Zeichens (siehe src/lib/monogram.ts) als Mittellinien,
// damit die Entwürfe es dicker zeichnen oder in 3D aufbauen können.
export type Pt = [number, number];

export const SLANT = Math.tan((20 * Math.PI) / 180);
export const CENTER_Y = 22.5;

const C = { x: 0, y: 0, w: 28, h: 32, r: 10 };
const S = { x: 33, y: 13, w: 28, h: 32, r: 8 };

export const C_PATH = `M28 0 H10 A10 10 0 0 0 0 10 V22 A10 10 0 0 0 10 32 H28`;
export const S_PATH = `M61 13 H41 A8 8 0 0 0 33 21 A8 8 0 0 0 41 29 H53 A8 8 0 0 1 61 37 A8 8 0 0 1 53 45 H33`;

function arc(cx: number, cy: number, r: number, from: number, to: number, steps = 48): Pt[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as Pt;
  });
}

export const C_LINE: Pt[] = [
  [C.x + C.w, C.y],
  ...arc(C.x + C.r, C.y + C.r, C.r, 270, 180),
  ...arc(C.x + C.r, C.y + C.h - C.r, C.r, 180, 90),
  [C.x + C.w, C.y + C.h],
];

export const S_LINE: Pt[] = [
  [S.x + S.w, S.y],
  ...arc(S.x + S.r, S.y + S.r, S.r, 270, 90, 96),
  ...arc(S.x + S.w - S.r, S.y + 3 * S.r, S.r, -90, 90, 96),
  [S.x, S.y + S.h],
];
