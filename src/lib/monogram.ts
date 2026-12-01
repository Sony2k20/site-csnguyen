// CS-Emblem (Entwurf E3a): breites C und S mit geraden Flanken und runden Ecken,
// gefasst von zwei eng beieinanderliegenden, haarfeinen Ringen.
// Alles besteht aus Linien. So teilen sich Logo und Ladebildschirm dieselbe Form.

/** Zeichenfläche in Emblem-Einheiten. */
export const MONO_VIEWBOX = { width: 120, height: 120 } as const;

export interface MonoStroke {
  d: string;
  /** Strichstärke in Emblem-Einheiten */
  w: number;
}

const r = (n: number) => Math.round(n * 100) / 100;

/**
 * C und S, beide exakt gleich breit. Die Enden sind um die halbe Strichstärke
 * gekürzt, damit die eckigen Linienenden genau an der Buchstabenkante aufhören.
 */
function letters(o: { x0: number; y0: number; w: number; h: number; gap: number; radius: number; weight: number }) {
  const { x0, y0, w, h, gap, radius: rc, weight } = o;
  const y1 = y0 + h;
  const ym = y0 + h / 2;
  const half = weight / 2;
  const rs = Math.min(rc, h / 4);
  const cx1 = x0 + w - half;
  const sx0 = x0 + w + gap;
  const sx1 = sx0 + w;
  const c =
    `M${r(cx1)} ${r(y0)} H${r(x0 + rc)} A${rc} ${rc} 0 0 0 ${r(x0)} ${r(y0 + rc)} ` +
    `V${r(y1 - rc)} A${rc} ${rc} 0 0 0 ${r(x0 + rc)} ${r(y1)} H${r(cx1)}`;
  const s =
    `M${r(sx1 - half)} ${r(y0)} H${r(sx0 + rs)} A${rs} ${rs} 0 0 0 ${r(sx0)} ${r(y0 + rs)} ` +
    `V${r(ym - rs)} A${rs} ${rs} 0 0 0 ${r(sx0 + rs)} ${r(ym)} H${r(sx1 - rs)} ` +
    `A${rs} ${rs} 0 0 1 ${r(sx1)} ${r(ym + rs)} V${r(y1 - rs)} A${rs} ${rs} 0 0 1 ${r(sx1 - rs)} ${r(y1)} H${r(sx0 + half)}`;
  return [
    { d: c, w: weight },
    { d: s, w: weight },
  ];
}

const ring = (rad: number) => `M${60 + rad} 60 A${rad} ${rad} 0 1 0 ${60 - rad} 60 A${rad} ${rad} 0 1 0 ${60 + rad} 60 Z`;

/** Alle Linien des Emblems: zwei Ringe, dann C und S. */
export const MONO_STROKES: MonoStroke[] = [
  { d: ring(55), w: 0.9 },
  { d: ring(52), w: 0.9 },
  ...letters({ x0: 23, y0: 45, w: 33, h: 30, gap: 8, radius: 7.5, weight: 2.8 }),
];

/** Sonnenuntergangs-Verlauf von oben nach unten. */
export const MONO_GRADIENT = [
  { offset: 0.1, color: '#ffd59e' },
  { offset: 0.38, color: '#ff9b8f' },
  { offset: 0.66, color: '#e46fb0' },
  { offset: 0.9, color: '#7b5be0' },
] as const;

const path = (s: MonoStroke, color: string, width: number) =>
  `<path d="${s.d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="square" stroke-linejoin="round"/>`;

/**
 * Das Emblem als haarfeine Kontur (für den Ladebildschirm): je Linie ein breiter
 * weißer Strich minus ein Strich in Originalbreite, als Maske über einer Farbfläche.
 */
export function monoOutlineSvg(color: string, hair = 0.7): string {
  const { width: w, height: h } = MONO_VIEWBOX;
  const mask = MONO_STROKES.map((s) => path(s, '#fff', s.w + 2 * hair) + path(s, '#000', s.w)).join('');
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">` +
    `<defs><mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}">${mask}</mask></defs>` +
    `<rect width="${w}" height="${h}" fill="${color}" mask="url(#m)"/></svg>`
  );
}
