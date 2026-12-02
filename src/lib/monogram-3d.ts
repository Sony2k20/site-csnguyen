// Entwürfe: das CS-Zeichen in verschiedenen 3D-Darstellungen für den Ladebildschirm
// „Glut“. Jede Darstellung ist eine Folge von Ebenen (von hinten nach vorn), jede
// Ebene zeichnet C und S als Linie in einer Farbe, verschoben und/oder skaliert.
// Dasselbe Bild in Weiß dient als Maske für Lichtfleck und Schein.

import { DEFAULT_SHAPE, monoPaths, type Shape } from './monogram';

type Affine = [number, number, number, number, number, number];

interface Layer {
  /** Verschiebung auf dem Bildschirm */
  dx?: number;
  dy?: number;
  /** Skalierung um die Mitte (Fluchtpunkt) */
  scale?: number;
  color: string;
  /** Strichbreite relativ zur Grundstärke */
  width?: number;
  /** Nur ein Buchstabe */
  part?: 'c' | 's';
}

export interface Render3d {
  /** Lage der Buchstabenebene im Raum, zusätzlich zur Neigung */
  plane?: Affine;
  shape?: Shape;
  layers: Layer[];
}

const r = (n: number) => Math.round(n * 100) / 100;
const mul = (a: Affine, b: Affine): Affine => [
  a[0] * b[0] + a[2] * b[1],
  a[1] * b[0] + a[3] * b[1],
  a[0] * b[2] + a[2] * b[3],
  a[1] * b[2] + a[3] * b[3],
  a[0] * b[4] + a[2] * b[5] + a[4],
  a[1] * b[4] + a[3] * b[5] + a[5],
];
const apply = (m: Affine, x: number, y: number): [number, number] => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

/** Farbe zwischen a und b, t von 0 bis 1 */
export function mix(a: string, b: string, t: number): string {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

/** Gleichmäßige Extrusion: n Ebenen bis zum Versatz dx/dy, Farbe von hinten nach vorn. */
export function extrude(dx: number, dy: number, back: string, near: string, step = 0.35, part?: 'c' | 's'): Layer[] {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / step));
  return Array.from({ length: n }, (_, i) => {
    const k = (n - i) / n;
    return { dx: r(dx * k), dy: r(dy * k), color: mix(near, back, k), part };
  });
}

/**
 * SVG der Darstellung. Mit `mono` werden alle Farben ersetzt (für Masken).
 * Zentrum und Fläche ergeben sich aus allen Ebenen, damit nichts abgeschnitten wird.
 */
export function render3dSvg(def: Render3d, mono?: string): string {
  const shape = def.shape ?? DEFAULT_SHAPE;
  const { c, s } = monoPaths(shape);
  const t = Math.tan((shape.slant * Math.PI) / 180);
  const boxes = [shape.c, shape.s];
  const cy0 = (Math.min(...boxes.map((b) => b.y)) + Math.max(...boxes.map((b) => b.y + b.h))) / 2;
  const skew: Affine = [1, 0, -t, 1, t * cy0, 0];
  const m = mul(def.plane ?? [1, 0, 0, 1, 0, 0], skew);

  const corners = boxes.flatMap((b) =>
    [
      [b.x, b.y],
      [b.x + b.w, b.y],
      [b.x, b.y + b.h],
      [b.x + b.w, b.y + b.h],
    ].map(([x, y]) => apply(m, x, y)),
  );
  const cx = (Math.min(...corners.map((p) => p[0])) + Math.max(...corners.map((p) => p[0]))) / 2;
  const cy = (Math.min(...corners.map((p) => p[1])) + Math.max(...corners.map((p) => p[1]))) / 2;
  const placed = def.layers.flatMap((l) =>
    corners.map(([x, y]) => {
      const k = l.scale ?? 1;
      return [cx + (x - cx) * k + (l.dx ?? 0), cy + (y - cy) * k + (l.dy ?? 0)];
    }),
  );
  const xs = placed.map((p) => p[0]);
  const ys = placed.map((p) => p[1]);
  const mx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const my = (Math.min(...ys) + Math.max(...ys)) / 2;
  const size = r(Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) + 2 * (shape.weight + 6));
  const vb = `${r(mx - size / 2)} ${r(my - size / 2)} ${size} ${size}`;

  const plane = `matrix(${m.map(r).join(' ')})`;
  const body = def.layers
    .map((l) => {
      const k = l.scale ?? 1;
      const move = `translate(${r((l.dx ?? 0) + cx * (1 - k))} ${r((l.dy ?? 0) + cy * (1 - k))})${k !== 1 ? ` scale(${r(k)})` : ''}`;
      const w = r(shape.weight * (l.width ?? 1));
      return `<g transform="${move}"><g transform="${plane}" stroke="${mono ?? l.color}" stroke-width="${w}">${l.part === 's' ? '' : '<use href="#c"/>'}${l.part === 'c' ? '' : '<use href="#s"/>'}</g></g>`;
    })
    .join('');
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"><defs><path id="c" d="${c}"/><path id="s" d="${s}"/></defs>` +
    `<g fill="none" stroke-linecap="square" stroke-linejoin="round">${body}</g></svg>`
  );
}
