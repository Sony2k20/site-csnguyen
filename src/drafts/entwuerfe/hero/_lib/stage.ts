// Auftritt nach dem Laden: Das Zeichen im Ladebildschirm blendet aus, währenddessen
// setzt sich der Hero schon zusammen. Klick oder Taste überspringt.
// Zum Prüfen: ?t=1.4 friert den Auftritt bei 1,4 s ein, ?t=end zeigt den Endzustand.
import gsap from 'gsap';

type Enter = (tl: gsap.core.Timeline) => void;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

export async function stage(ready: Promise<unknown>, enter: Enter): Promise<void> {
  const root = document.documentElement;
  const loader = document.querySelector<HTMLElement>('[data-loader]')!;
  const freeze = new URLSearchParams(location.search).get('t');
  const instant = reducedMotion || freeze !== null;
  const shown = instant
    ? Promise.resolve()
    : new Promise<void>((resolve) => {
        if (loader.classList.contains('is-ready')) resolve();
        else loader.addEventListener('cs-loader-ready', () => resolve(), { once: true });
      }).then(() => wait(2000));

  await Promise.all([ready, document.fonts.ready]);

  const tl = gsap.timeline({ paused: true });
  tl.to('[data-loader-logo]', { opacity: 0, duration: 0.7, ease: 'power2.inOut' }, 0);
  tl.to(loader, { opacity: 0, duration: 0.9, ease: 'power1.inOut' }, 0.5);
  tl.set(loader, { display: 'none' }, 1.4);
  const inner = gsap.timeline();
  enter(inner);
  tl.add(inner, 0.6);
  tl.call(() => root.classList.add('is-done'));
  Object.assign(window, { __stage: tl });
  root.classList.add('is-staged');

  if (instant) {
    if (freeze !== null && freeze !== 'end') tl.pause(Number(freeze));
    else tl.progress(1);
    return;
  }

  let skipped = false;
  const skip = (event: Event) => {
    if (event instanceof KeyboardEvent && !['Escape', 'Enter', ' '].includes(event.key)) return;
    skipped = true;
    tl.progress(1);
    stop();
  };
  const stop = () => {
    removeEventListener('pointerdown', skip);
    removeEventListener('keydown', skip);
  };
  addEventListener('pointerdown', skip);
  addEventListener('keydown', skip);
  tl.eventCallback('onComplete', stop);

  await shown;
  if (!skipped) tl.play();
}

/** Menü, Text und Buttons kommen bei allen Entwürfen zuletzt. */
export function enterUi(tl: gsap.core.Timeline, at: number): void {
  tl.fromTo(
    '[data-in="ui"]',
    { autoAlpha: 0, y: 14 },
    { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.07 },
    at,
  );
  tl.fromTo('[data-in="nav"]', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8, ease: 'power1.out' }, at + 0.1);
}

/** Weich nachlaufende Zeigerposition, −1 bis 1. */
export const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
if (!reducedMotion && matchMedia('(hover: hover)').matches) {
  addEventListener('pointermove', (e) => {
    pointer.tx = (e.clientX / innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / innerHeight) * 2 - 1;
  });
}

/** Zeichnet, solange die Fläche sichtbar ist. Bei reduzierter Bewegung steht die Zeit still. */
export function loop(canvas: HTMLCanvasElement, draw: (time: number) => void): void {
  let visible = true;
  let time = 20;
  let last = performance.now();
  new IntersectionObserver(([entry]) => (visible = entry.isIntersecting)).observe(canvas);
  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (visible) {
      if (!reducedMotion) time += dt;
      const k = 1 - Math.exp(-dt * 3.2);
      pointer.x += (pointer.tx - pointer.x) * k;
      pointer.y += (pointer.ty - pointer.y) * k;
      draw(time);
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/** Breite zwischen den Seitenrändern, dieselben wie in der Navigation. */
export function contentWidth(): number {
  const top = document.querySelector<HTMLElement>('.top')!;
  return top.clientWidth - 2 * parseFloat(getComputedStyle(top).paddingLeft);
}

/** Schrift so groß setzen, dass die breiteste Zeile genau in die Breite passt. */
export function fitText(el: HTMLElement, width: number, maxHeight = Infinity, overshoot = 1): void {
  el.style.fontSize = '100px';
  // offsetWidth statt getBoundingClientRect: Der Auftritt vergrößert die Wörter gerade.
  const size = Math.min((width / el.offsetWidth) * 100 * overshoot, (maxHeight / el.offsetHeight) * 100);
  el.style.fontSize = `${Math.floor(size * 10) / 10}px`;
}
