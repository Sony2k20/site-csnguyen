// Gemeinsames für die Porträt-Entwürfe (3A bis 4A): ein echtes Foto, freigestellt, mit
// geschätzter Tiefe. Der Kopf steht vor dem Namen und dreht sich leicht zur Maus.
import { rgb, createShader } from './gl';
import { canHover, fitName, isPortrait, nameEl } from './name-stage';
import { portraitFrag } from './portrait.frag';
import { loop, pointer, reducedMotion } from './stage';
import { tone } from './cool';
import { createTrail, type Pen, type Trail, type TrailOptions } from './trail';

export interface PortraitOptions {
  photo: string;
  depth: string;
  /** Scheitel und Augenhöhe im Bild, 0 bis 1 von oben */
  crown: number;
  eyes: number;
  /** Kinn im Bild, 0 bis 1 von oben; im Hochformat endet das Kinn über dem Text */
  chin: number;
  /** Mitte des Kopfes im Bild, 0 bis 1 von links */
  center: number;
  /** Wie weit das Foto unten über den Rand hinausreicht */
  zoom: number;
  /** Wo der Scheitel im Namen sitzt, als Anteil seiner Höhe: bei einer Zeile, bei zwei Zeilen */
  overlap?: readonly [number, number];
  lightColor: string;
  /** Ton der Schatten im Schwarzweiß, ohne Angabe Nachtblau */
  shadow?: string;
  /** Farbspur: Wo die Linse übers Gesicht zieht, bleibt die Farbe eine Weile stehen. */
  trail?: TrailOptions;
  /** Wie stark sich der Kopf zur Maus dreht; 0 hält ihn still */
  turn?: number;
  /** Radius der Linse, wenn sie der Maus folgt, als Anteil der Bildbreite */
  lens?: number;
}

/** Werte, die der Auftritt verändert. */
export interface PortraitState {
  reveal: number;
  blur: number;
  scale: number;
  light: number;
  color: number;
  lens: number;
  /** 0: Linse sitzt auf den Augen, 1: folgt der Maus */
  follow: number;
}

const load = async (src: string) => {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
};

export function portrait(canvas: HTMLCanvasElement, options: PortraitOptions) {
  const state: PortraitState = { reveal: 0, blur: 5, scale: 1.1, light: 0, color: 0, lens: 0, follow: 0 };
  const shader = createShader(canvas, portraitFrag, 2, true);
  if (!shader) return { state, ready: Promise.resolve() };

  let trail: Trail | null = null;
  const ready = Promise.all([load(options.photo), load(options.depth)]).then(([photo, depth]) => {
    shader.texture('uPhoto', photo, true);
    shader.texture('uDepth', depth);
    const aspect = photo.naturalWidth / photo.naturalHeight;
    if (options.trail) {
      trail = createTrail(aspect, options.lens ?? 0.34, options.trail);
      shader.texture('uTrail', trail.canvas);
      shader.set('uTrailOn', 1);
    }
    return aspect;
  });

  let rect = [0, 0, 1, 1];
  let aspect = 2 / 3;
  const layout = () => {
    shader.fit();
    fitName();
    const name = nameEl();
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    // Der Scheitel ragt in den Namen, ohne Angabe bis in seine untere Hälfte.
    const lines = isPortrait() ? 2 : 1;
    const [one, two] = options.overlap ?? [0.5, 0.78];
    const crownY = name.offsetTop + name.offsetHeight * (lines === 1 ? one : two);
    let height = ((h - crownY) / (1 - options.crown)) * options.zoom;
    height = Math.min(height, (w * 1.35) / aspect);
    if (lines === 2) {
      const text = document.querySelector<HTMLElement>('.f__left')!.offsetTop - 16;
      height = Math.min(height, (text - crownY) / (options.chin - options.crown));
    }
    rect = [w / 2 - height * aspect * options.center, crownY - options.crown * height, height * aspect, height];
  };
  ready.then((a) => {
    aspect = a;
    layout();
  });
  layout();
  document.fonts.ready.then(layout);
  new ResizeObserver(layout).observe(canvas);

  shader.set('uShadow', rgb(options.shadow ?? tone.navy).map((v, i) => v * [0.9, 1, 1.1][i]));
  shader.set('uLightColor', rgb(options.lightColor));
  const light = { x: 0, y: 0 };
  const lens = { x: 0, y: 0 };
  let seen = false;
  let placed = false;
  // Das Foto, wie es gerade gezeichnet wird (mit dem Zoom des Auftritts), in CSS-px der Fläche.
  let shown = [0, 0, 1, 1];
  const now = () => performance.now() / 1000;

  let pen: Pen | null = null;

  // Zum Prüfen im Browser.
  Object.assign(window, { __portrait: { state, light, lens, pointer, get trail() { return trail; } } });

  loop(canvas, (time) => {
    if (!seen) return;
    const [x, y, w, h] = rect;
    // Um die Augen herum zoomen, damit das Gesicht beim Auftritt an seinem Platz bleibt.
    const ex = x + w * options.center;
    const ey = y + h * options.eyes;
    const s = state.scale;
    shown = [ex + (x - ex) * s, ey + (y - ey) * s, w * s, h * s];
    shader.set('uRect', shown);

    const hover = canHover && (pointer.tx !== 0 || pointer.ty !== 0);
    const t = reducedMotion ? 0.6 : time;
    const idle = { x: Math.sin(t * 0.31) * 0.55, y: Math.sin(t * 0.23 + 1) * 0.35 };
    const px = hover ? pointer.x : idle.x;
    const py = hover ? pointer.y : idle.y;
    const turn = options.turn ?? 1;
    shader.set('uTilt', [-px * 0.022 * turn, -py * 0.014 * turn]);

    // Ziel des Lichts: der Zeiger, ohne Maus wandert es über das Gesicht.
    const tx = hover ? ((pointer.x + 1) / 2) * innerWidth - canvas.getBoundingClientRect().left : ex + idle.x * w * 0.45;
    const ty = hover ? ((pointer.y + 1) / 2) * innerHeight - canvas.getBoundingClientRect().top : ey + idle.y * h * 0.2;
    if (!placed) {
      // Beim ersten Bild direkt aufs Gesicht setzen, nicht aus der Ecke heranfliegen lassen.
      placed = true;
      Object.assign(light, { x: tx, y: ty });
      Object.assign(lens, { x: tx, y: ty });
    }
    light.x += (tx - light.x) * 0.12;
    light.y += (ty - light.y) * 0.12;
    lens.x += (tx - lens.x) * 0.16;
    lens.y += (ty - lens.y) * 0.16;
    shader.set('uLight', [light.x, light.y, w * 0.55, state.light]);
    const f = state.follow;
    const small = w * (options.lens ?? 0.34);
    const radius = state.lens * (Math.max(canvas.clientWidth, canvas.clientHeight) * (1 - f) + small * f);
    shader.set('uLens', [ex + (lens.x - ex) * f, ey + (lens.y - ey) * f, Math.max(radius, 1), state.lens > 0 ? 1 : 0]);

    if (trail) {
      // Erst wenn die Linse an der Maus hängt, hinterlässt sie eine Spur.
      pen ??= trail.pen();
      if (f > 0.98 && state.lens > 0.98) pen.to((lens.x - shown[0]) / shown[2], (lens.y - shown[1]) / shown[3], now());
      else pen.lift();
      if (trail.draw(now())) shader.texture('uTrail', trail.canvas);
    }

    shader.set('uColor', state.color);
    shader.set('uReveal', state.reveal);
    shader.set('uBlur', state.blur);
    shader.set('uTime', time);
    shader.set('uDpr', shader.dpr);
    shader.draw();
  });

  return {
    state,
    ready: ready.then(() => {
      seen = true;
    }),
  };
}
