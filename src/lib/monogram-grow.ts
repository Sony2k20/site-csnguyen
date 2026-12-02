// Entwurf: Ladebildschirm „Glut“, bei dem das CS-Zeichen flach beginnt und im
// Laufe der Animation Tiefe bekommt. Alles steckt in einem SVG mit SMIL-Animation:
// die Tiefenebenen wandern aus der Vorderseite nach hinten, und Schein, Lichtfleck
// und Umriss folgen der wachsenden Form genau (mit einer festen CSS-Maske ginge das nicht).

import { DEFAULT_SHAPE, monoFrame, monoPaths } from './monogram';

const r = (n: number) => Math.round(n * 100) / 100;

/** Farbe heller machen wie CSS brightness(f). */
function bright(hex: string, f: number): string {
  return (
    '#' +
    [1, 3, 5]
      .map((i) => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * f)).toString(16).padStart(2, '0'))
      .join('')
  );
}

export interface GrowOptions {
  /** eindeutiger Präfix für Ids, falls mehrere SVGs auf der Seite stehen */
  id: string;
  /** 'kontur': Vorderseite gefüllt, Körper als Haarlinie. 'lichtkante': zwei Töne plus helle Oberkante. */
  look: 'kontur' | 'lichtkante';
  /** Takt von Schein, Ton und Lichtfleck in Sekunden */
  beat?: number;
  /** Verlauf der Tiefe: Dauer in Sekunden, Zeitpunkte 0..1 und Tiefe 0..1 dazu */
  depth: { dur: number; times: number[]; values: number[] };
}

const FRONT = '#27264d';
const SIDE = '#1c1b34';
const LINE = '#3a3866';
const GLOW = '#38365d';
/** Aufhellung im Takt, entspricht #1f1f38 → #38365d */
const LIFT = 1.75;
const EASE = '0.455 0.03 0.515 0.955';

export function growSvg(o: GrowOptions): string {
  const shape = DEFAULT_SHAPE;
  const { c, s } = monoPaths(shape);
  const f = monoFrame(shape);
  const w = shape.weight;
  const beat = o.beat ?? 2.15;
  const P = o.id;

  // Tiefe wie Entwurf 10i (4/4 vor der Neigung), auf dem Bildschirm
  const DX = 4 - Math.tan((shape.slant * Math.PI) / 180) * 4;
  const DY = 4;
  const n = Math.ceil(Math.hypot(DX, DY) / 0.35);

  const depthTimes = o.depth.times.join(';');
  const depthSplines = o.depth.times.slice(1).map(() => '0.65 0 0.35 1').join(';');
  const move = (x: number, y: number) =>
    `<animateTransform attributeName="transform" type="translate" dur="${o.depth.dur}s" repeatCount="indefinite" ` +
    `keyTimes="${depthTimes}" values="${o.depth.values.map((v) => `${r(x * v)} ${r(y * v)}`).join(';')}" calcMode="spline" keySplines="${depthSplines}"/>`;

  // Takt: 0–22 % ruhig, 42 % hell, ab 92 % wieder ruhig
  const beatAnim = (attr: string, a: string, b: string) =>
    `<animate attributeName="${attr}" dur="${beat}s" repeatCount="indefinite" keyTimes="0;0.22;0.42;0.92;1" ` +
    `values="${a};${a};${b};${a};${a}" calcMode="spline" keySplines="0 0 1 1;${EASE};${EASE};0 0 1 1"/>`;
  const toneAnim = (color: string, attr = 'stroke') => beatAnim(attr, color, bright(color, LIFT));

  const letters = `<g transform="${f.skew}"><use href="#${P}c"/><use href="#${P}s"/></g>`;
  /** Ebene k (1 = direkt hinter der Vorderseite, n = Rückseite) */
  const layer = (k: number, inner = letters) => `<g>${move((DX * k) / n, (DY * k) / n)}${inner}</g>`;
  const back = (inner = letters) => Array.from({ length: n }, (_, i) => layer(n - i, inner)).join('');
  const body = (inner = letters) => back(inner) + inner;
  const pen = (color: string, width: number, inner: string, anim = '') =>
    `<g fill="none" stroke="${color}" stroke-width="${r(width)}" stroke-linecap="square" stroke-linejoin="round">${anim}${inner}</g>`;

  const { x, y, size } = f;
  const S = size;

  // Schein: der ganze Körper weichgezeichnet, Deckkraft im Takt
  const glow =
    `<g filter="url(#${P}b)" opacity="0.15">${beatAnim('opacity', '0.15', '0.9')}${pen(GLOW, w, body())}</g>`;

  // Lichtfleck wie im Loader: schräger Fleck von oben links nach unten rechts
  const blob =
    `<g><animateTransform attributeName="transform" type="translate" dur="${beat}s" repeatCount="indefinite" ` +
    `keyTimes="0;0.92;1" values="${r(x - 0.3 * S)} ${r(y - 0.1 * S)};${r(x + 1.3 * S)} ${r(y + 1.2 * S)};${r(x + 1.3 * S)} ${r(y + 1.2 * S)}" ` +
    `calcMode="spline" keySplines="0.77 0 0.175 1;0 0 1 1"/>` +
    `<rect x="${r(-0.2 * S)}" y="${r(-0.4 * S)}" width="${r(0.4 * S)}" height="${r(0.8 * S)}" fill="url(#${P}g)" filter="url(#${P}f)" transform="matrix(1 1 -1 1 0 0)"/></g>`;

  let art = '';
  let mask = pen('#fff', w, body());
  if (o.look === 'lichtkante') {
    // Seiten flach, darauf eine helle Oberkante, die mit der Tiefe erscheint, dann die Vorderseite
    const edge = `<g>${move(0, -0.45)}${letters}</g>`;
    art =
      pen(SIDE, w, back(), toneAnim(SIDE)) +
      `<g opacity="0">${`<animate attributeName="opacity" dur="${o.depth.dur}s" repeatCount="indefinite" keyTimes="${depthTimes}" values="${o.depth.values.join(';')}" calcMode="spline" keySplines="${depthSplines}"/>`}${pen(LINE, w, edge, toneAnim(LINE))}</g>` +
      pen(FRONT, w, letters, toneAnim(FRONT));
    mask = pen('#fff', w, back() + letters);
  } else {
    // Umriss des ganzen Körpers als Haarlinie (breit weiß minus normal schwarz), darüber die gefüllte Vorderseite
    const hair = 0.45;
    art =
      `<mask id="${P}o" maskUnits="userSpaceOnUse" x="${x}" y="${y}" width="${S}" height="${S}">` +
      pen('#fff', w + 2 * hair, body()) +
      pen('#000', w, body()) +
      `</mask>` +
      `<rect x="${x}" y="${y}" width="${S}" height="${S}" fill="${LINE}" mask="url(#${P}o)">${toneAnim(LINE, 'fill')}</rect>` +
      pen(FRONT, w, letters, toneAnim(FRONT));
    mask = pen('#fff', w + 2 * hair, body());
  }

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f.viewBox}" aria-hidden="true">` +
    `<defs><path id="${P}c" d="${c}"/><path id="${P}s" d="${s}"/>` +
    `<filter id="${P}b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${r(S * 0.03)}"/></filter>` +
    `<filter id="${P}f" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${r(S * 0.045)}"/></filter>` +
    `<linearGradient id="${P}g" x1="1" y1="0" x2="0" y2="1"><stop offset="0.2" stop-color="#ffb2c6"/><stop offset="0.7" stop-color="#988bd0"/></linearGradient>` +
    `<mask id="${P}m" maskUnits="userSpaceOnUse" x="${x}" y="${y}" width="${S}" height="${S}">${mask}</mask>` +
    `</defs>` +
    glow +
    art +
    `<g mask="url(#${P}m)">${blob}</g>` +
    `</svg>`
  );
}
