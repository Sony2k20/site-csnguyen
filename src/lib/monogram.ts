// CS-Zeichen (Entwurf 10i „Tiefenverlauf“): C und S mit geraden Flanken und runden
// Ecken, 20° kursiv, das C steht höher als das S. Das Zeichen hat räumliche Tiefe
// nach hinten unten, die Seitenflächen werden nach hinten dunkler.
// Alles besteht aus Linien. So teilen sich Logo und Ladebildschirm dieselbe Form.
//
// Die Form ist über `Shape` einstellbar, damit sich Entwürfe ohne Kopie des Codes
// vergleichen lassen. Ohne Angabe gilt immer Entwurf 10i.

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
  radius: number;
}

export interface Shape {
  /** Strichstärke in Zeichen-Einheiten */
  weight: number;
  /** Neigung in Grad, oben nach rechts */
  slant: number;
  c: Box;
  s: Box;
  /** Versatz der Rückseite; 0/0 heißt flach */
  depth: { dx: number; dy: number };
}

/** Entwurf 10i */
export const DEFAULT_SHAPE: Shape = {
  weight: 2.8,
  slant: 20,
  c: { x: 0, y: 0, w: 28, h: 32, radius: 10 },
  s: { x: 33, y: 13, w: 28, h: 32, radius: 10 },
  depth: { dx: 4, dy: 4 },
};

const r = (n: number) => Math.round(n * 100) / 100;

/** Die Enden sind um die halbe Strichstärke gekürzt, damit die eckigen Linienenden an der Buchstabenkante aufhören. */
function letterC(b: Box, weight: number): string {
  const rc = Math.min(b.radius, b.w / 2, b.h / 2);
  const x1 = b.x + b.w - weight / 2;
  const y1 = b.y + b.h;
  return (
    `M${r(x1)} ${r(b.y)} H${r(b.x + rc)} A${rc} ${rc} 0 0 0 ${r(b.x)} ${r(b.y + rc)} ` +
    `V${r(y1 - rc)} A${rc} ${rc} 0 0 0 ${r(b.x + rc)} ${r(y1)} H${r(x1)}`
  );
}

function letterS(b: Box, weight: number): string {
  const rs = Math.min(b.radius, b.h / 4, b.w / 2);
  const half = weight / 2;
  const x0 = b.x;
  const x1 = b.x + b.w;
  const y1 = b.y + b.h;
  const ym = b.y + b.h / 2;
  return (
    `M${r(x1 - half)} ${r(b.y)} H${r(x0 + rs)} A${rs} ${rs} 0 0 0 ${r(x0)} ${r(b.y + rs)} ` +
    `V${r(ym - rs)} A${rs} ${rs} 0 0 0 ${r(x0 + rs)} ${r(ym)} H${r(x1 - rs)} ` +
    `A${rs} ${rs} 0 0 1 ${r(x1)} ${r(ym + rs)} V${r(y1 - rs)} A${rs} ${rs} 0 0 1 ${r(x1 - rs)} ${r(y1)} H${r(x0 + half)}`
  );
}

interface Geometry {
  weight: number;
  cPath: string;
  sPath: string;
  /** Zwischenschritte der Tiefe von vorn nach hinten, der letzte ist die Rückseite. */
  layers: [number, number][];
  frame: { x: number; y: number; size: number; minY: number; maxY: number; viewBox: string; skew: string };
}

function geometry(shape: Shape): Geometry {
  const { weight, slant, c, s, depth } = shape;
  const n = Math.ceil(Math.hypot(depth.dx, depth.dy) / 0.35);
  const layers = Array.from({ length: n }, (_, i): [number, number] => [r(((i + 1) / n) * depth.dx), r(((i + 1) / n) * depth.dy)]);

  // Quadratische Zeichenfläche um das geneigte Zeichen samt Tiefe.
  const t = Math.tan((slant * Math.PI) / 180);
  const boxes = [c, s].flatMap((b) => [b, { ...b, x: b.x + depth.dx, y: b.y + depth.dy }]);
  const minY = Math.min(...boxes.map((b) => b.y));
  const maxY = Math.max(...boxes.map((b) => b.y + b.h));
  const cy = (minY + maxY) / 2;
  const xs = boxes.flatMap((b) =>
    [
      [b.x, b.y],
      [b.x + b.w, b.y],
      [b.x, b.y + b.h],
      [b.x + b.w, b.y + b.h],
    ].map(([x, y]) => x + t * (cy - y)),
  );
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const size = r(Math.max(maxX - minX, maxY - minY) + 2 * (weight + 6));
  const x = r((minX + maxX) / 2 - size / 2);
  const y = r(cy - size / 2);
  return {
    weight,
    cPath: letterC(c, weight),
    sPath: letterS(s, weight),
    layers,
    frame: {
      x,
      y,
      size,
      minY,
      maxY,
      viewBox: `${x} ${y} ${size} ${size}`,
      /** Neigung um die Mitte, damit das Zeichen nicht seitlich wandert */
      skew: `matrix(1 0 ${r(-t)} 1 ${r(t * cy)} 0)`,
    },
  };
}

/** Zeichenfläche und Neigung einer Form, für eigene Darstellungen. */
export function monoFrame(shape: Shape = DEFAULT_SHAPE): Geometry['frame'] {
  return geo(shape === DEFAULT_SHAPE ? undefined : shape).frame;
}

/** Die reinen Buchstabenpfade (ohne Neigung und Tiefe), für eigene Darstellungen. */
export function monoPaths(shape: Shape = DEFAULT_SHAPE): { c: string; s: string } {
  return { c: letterC(shape.c, shape.weight), s: letterS(shape.s, shape.weight) };
}

const DEFAULT_GEOMETRY = geometry(DEFAULT_SHAPE);
const geo = (shape?: Shape) => (shape ? geometry(shape) : DEFAULT_GEOMETRY);

/** Sonnenuntergangs-Verlauf von oben nach unten. */
export const MONO_GRADIENT = [
  { offset: 0.1, color: '#ffd59e' },
  { offset: 0.38, color: '#ff9b8f' },
  { offset: 0.66, color: '#e46fb0' },
  { offset: 0.9, color: '#7b5be0' },
] as const;

// Bausteine: C und S werden einmal definiert und für jede Schicht per <use> wiederholt.
const defs = (g: Geometry, p: string) => `<path id="${p}c" d="${g.cPath}"/><path id="${p}s" d="${g.sPath}"/>`;
const letters = (p: string) => `<use href="#${p}c"/><use href="#${p}s"/>`;
const at = ([x, y]: [number, number], inner: string) => `<g transform="translate(${x} ${y})">${inner}</g>`;
const pen = (color: string, width: number, inner: string) =>
  `<g fill="none" stroke="${color}" stroke-width="${r(width)}" stroke-linecap="square" stroke-linejoin="round">${inner}</g>`;

/**
 * Das Zeichen als haarfeine Kontur (für den Ladebildschirm): Umriss des ganzen
 * Körpers plus Kontur der Vorderseite. Je Linie ein breiter heller Strich minus
 * ein dunkler in Originalbreite, als Maske über einer Farbfläche. Die Fläche
 * außerhalb ist transparent, das Bild taugt also auch als CSS-Maske.
 */
export function monoOutlineSvg(color: string, hair = 0.7, shape?: Shape): string {
  const g = geo(shape);
  const { x, y, size, viewBox, skew } = g.frame;
  const body = (inner: string) => g.layers.map((l) => at(l, inner)).join('') + inner;
  const mask =
    pen('#fff', g.weight + 2 * hair, body(letters(''))) +
    pen('#000', g.weight, body(letters(''))) +
    pen('#fff', g.weight + 2 * hair, letters('')) +
    pen('#000', g.weight, letters(''));
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">` +
    `<defs>${defs(g, '')}<mask id="m" maskUnits="userSpaceOnUse" x="${x}" y="${y}" width="${size}" height="${size}">` +
    `<g transform="${skew}">${mask}</g></mask></defs>` +
    `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="${color}" mask="url(#m)"/></svg>`
  );
}

/**
 * Das gefüllte Zeichen mit Verlauf (für den Header). Jede Schicht der Tiefe ist
 * deckend und wird nach hinten stärker abgedunkelt.
 * @param id eindeutiger Präfix, falls das Zeichen mehrfach auf der Seite steht
 * @param factor Faktor für die Strichstärke; klein dargestellt braucht es etwas mehr
 */
export function monoMarkSvg(id: string, factor = 1.5, shape?: Shape): string {
  const g = geo(shape);
  const { viewBox, skew, minY, maxY } = g.frame;
  const w = g.weight * factor;
  const grad = `url(#${id}-g)`;
  const stops = MONO_GRADIENT.map((s) => `<stop offset="${s.offset}" stop-color="${s.color}"/>`).join('');
  const n = g.layers.length;
  const side = [...g.layers]
    .reverse()
    .map((l, k) => at(l, pen(grad, w, letters(id)) + pen(`rgba(12,13,27,${r(0.85 * (1 - k / n))})`, w, letters(id))))
    .join('');
  return (
    `<svg viewBox="${viewBox}" aria-hidden="true" focusable="false"><defs>${defs(g, id)}` +
    `<linearGradient id="${id}-g" x1="0" y1="${r(minY - 2)}" x2="0" y2="${r(maxY + 2)}" gradientUnits="userSpaceOnUse">${stops}</linearGradient>` +
    `</defs><g transform="${skew}">${side}${pen(grad, w, letters(id))}</g></svg>`
  );
}

/**
 * Das Zeichen als volle Fläche in einer Farbe (Entwürfe für den gefüllten
 * Ladebildschirm). Außen transparent, taugt also auch als CSS-Maske.
 * @param part nur C, nur S oder beide
 * @param depth mit Tiefe (ganzer Körper) oder nur die Vorderseite
 */
export function monoSolidSvg(
  color: string,
  { part = 'cs', depth = true, shape }: { part?: 'cs' | 'c' | 's'; depth?: boolean; shape?: Shape } = {},
): string {
  const g = geo(shape);
  const { viewBox, skew } = g.frame;
  const inner = (part.includes('c') ? '<use href="#c"/>' : '') + (part.includes('s') ? '<use href="#s"/>' : '');
  const body = depth ? g.layers.map((l) => at(l, inner)).join('') + inner : inner;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"><defs>${defs(g, '')}</defs>` +
    `<g transform="${skew}">${pen(color, g.weight, body)}</g></svg>`
  );
}
