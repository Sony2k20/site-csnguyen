// Porträt im Hero: ein freigestelltes Foto mit geschätzter Tiefe, in Schwarzweiß. Der Kopf steht
// still unter dem Namen. Eine Farblinse folgt der Maus und hinterlässt eine kurze Farbspur; ohne
// Maus (Touch) wandert sie von selbst über das Gesicht.
import { createShader, rgb } from './gl';
import { portraitFrag } from './portrait.frag';
import { canHover, isPortrait, loop, pointer, reducedMotion } from './stage';
import { createTrail, type Pen, type Trail, type TrailOptions } from './trail';

export interface PortraitOptions {
  photo: string;
  /** Tiefenkarte in Graustufen, hell ist nah */
  depth: string;
  /** Name und Textblock unten links: Zwischen beiden steht der Kopf. */
  name: HTMLElement;
  text: HTMLElement;
  /** Setzt den Namen auf die volle Breite, bevor das Foto daran ausgerichtet wird. */
  fit: () => void;
  /** Scheitel, Augen und Kinn im Bild, 0 bis 1 von oben */
  crown: number;
  eyes: number;
  chin: number;
  /** Mitte des Kopfes im Bild, 0 bis 1 von links */
  center: number;
  /** Wie weit das Foto unten über den Rand hinausreicht */
  zoom: number;
  /** Wo der Scheitel im Namen sitzt, als Anteil seiner Höhe: bei einer Zeile, bei zwei Zeilen */
  overlap: readonly [number, number];
  /** Radius der Linse, als Anteil der Bildbreite */
  lens: number;
  trail: TrailOptions;
  /** Ton der Schatten im Schwarzweiß */
  shadow: string;
  lightColor: string;
}

/** Werte, die der Auftritt verändert. */
export interface PortraitState {
  reveal: number;
  blur: number;
  scale: number;
  light: number;
  lens: number;
  /** 0: Linse sitzt groß auf den Augen, 1: folgt klein der Maus */
  follow: number;
}

const load = async (src: string) => {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
};

export function portrait(canvas: HTMLCanvasElement, options: PortraitOptions) {
  const state: PortraitState = { reveal: 0, blur: 5, scale: 1.1, light: 0, lens: 0, follow: 0 };
  const shader = createShader(canvas, portraitFrag, 2, true);
  if (!shader) return { state, ready: Promise.resolve() };

  let trail: Trail | null = null;
  let pen: Pen | null = null;
  const ready = Promise.all([load(options.photo), load(options.depth)]).then(([photo, depth]) => {
    shader.texture('uPhoto', photo, true);
    shader.texture('uDepth', depth);
    const aspect = photo.naturalWidth / photo.naturalHeight;
    trail = createTrail(aspect, options.lens, options.trail);
    pen = trail.pen();
    shader.texture('uTrail', trail.canvas);
    return aspect;
  });

  let rect = [0, 0, 1, 1];
  let aspect = 2 / 3;
  const layout = () => {
    shader.fit();
    options.fit();
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const { name } = options;
    const lines = isPortrait() ? 2 : 1;
    const crownY = name.offsetTop + name.offsetHeight * options.overlap[lines - 1];
    let height = ((h - crownY) / (1 - options.crown)) * options.zoom;
    height = Math.min(height, (w * 1.35) / aspect);
    if (lines === 2) {
      // Im Hochformat endet das Kinn über dem Text.
      height = Math.min(height, (options.text.offsetTop - 16 - crownY) / (options.chin - options.crown));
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

  shader.set('uShadow', rgb(options.shadow).map((v, i) => v * [0.9, 1, 1.1][i]));
  shader.set('uLightColor', rgb(options.lightColor));
  const light = { x: 0, y: 0 };
  const lens = { x: 0, y: 0 };
  let seen = false;
  let placed = false;
  const now = () => performance.now() / 1000;

  loop(canvas, (time) => {
    if (!seen) return;
    const [x, y, w, h] = rect;
    // Um die Augen herum zoomen, damit das Gesicht beim Auftritt an seinem Platz bleibt.
    const ex = x + w * options.center;
    const ey = y + h * options.eyes;
    const s = state.scale;
    const shown = [ex + (x - ex) * s, ey + (y - ey) * s, w * s, h * s];
    shader.set('uRect', shown);

    // Ziel von Licht und Linse: der Zeiger; ohne Maus wandern sie über das Gesicht.
    const hover = canHover && (pointer.tx !== 0 || pointer.ty !== 0);
    const t = reducedMotion ? 0.6 : time;
    const box = canvas.getBoundingClientRect();
    const tx = hover ? ((pointer.x + 1) / 2) * innerWidth - box.left : ex + Math.sin(t * 0.31) * 0.55 * w * 0.45;
    const ty = hover ? ((pointer.y + 1) / 2) * innerHeight - box.top : ey + Math.sin(t * 0.23 + 1) * 0.35 * h * 0.2;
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
    const radius = state.lens * (Math.max(canvas.clientWidth, canvas.clientHeight) * (1 - f) + w * options.lens * f);
    shader.set('uLens', [ex + (lens.x - ex) * f, ey + (lens.y - ey) * f, Math.max(radius, 1), state.lens > 0 ? 1 : 0]);

    if (trail && pen) {
      // Erst wenn die Linse an der Maus hängt, hinterlässt sie eine Spur.
      if (f > 0.98 && state.lens > 0.98) pen.to((lens.x - shown[0]) / shown[2], (lens.y - shown[1]) / shown[3], now());
      else pen.lift();
      if (trail.draw(now())) shader.texture('uTrail', trail.canvas);
    }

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
