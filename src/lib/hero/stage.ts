// Auftritt des Heros, abgestimmt mit dem Ladebildschirm (Intro.astro): Ist der Hero bereit, meldet
// er das mit „cs-hero-ready“. Der Ladebildschirm blendet dann aus, meldet das mit „cs-intro-leave“,
// und währenddessen setzt sich der Hero zusammen. Klick oder Taste überspringt den Auftritt.
// Zum Prüfen: ?t=1.4 friert den Auftritt bei 1,4 s ein, ?t=end zeigt den Endzustand.
import gsap from 'gsap';

declare global {
  interface Window {
    csHeroReady?: boolean;
    csIntroLeft?: boolean;
  }
}

export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const canHover = !reducedMotion && matchMedia('(hover: hover)').matches;
/** Schmale oder hohe Fläche: Der Name steht in zwei Zeilen. */
export const isPortrait = (): boolean => matchMedia('(max-width: 720px), (max-aspect-ratio: 9/10)').matches;

/** Bis der Ladebildschirm ausblendet; ohne Ladebildschirm sofort. */
const introLeft = () =>
  new Promise<void>((resolve) => {
    if (window.csIntroLeft || !document.documentElement.classList.contains('cs-intro-running')) resolve();
    else addEventListener('cs-intro-leave', () => resolve(), { once: true });
  });

export async function enter(ready: Promise<unknown>, build: (tl: gsap.core.Timeline) => void): Promise<void> {
  const root = document.documentElement;
  const freeze = new URLSearchParams(location.search).get('t');
  const instant = reducedMotion || freeze !== null;

  await Promise.all([ready, document.fonts.ready]);
  const tl = gsap.timeline({ paused: true });
  build(tl);
  root.classList.add('is-hero-staged');
  window.csHeroReady = true;
  dispatchEvent(new Event('cs-hero-ready'));

  if (instant) {
    if (freeze !== null && freeze !== 'end') tl.pause(Number(freeze));
    else tl.progress(1);
    return;
  }

  const intro = root.classList.contains('cs-intro-running');
  await introLeft();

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

  // Der Ladebildschirm ist nach gut einer Sekunde halb durchsichtig; dann setzt sich der Hero schon zusammen.
  gsap.delayedCall(intro ? 1.1 : 0, () => {
    if (!skipped) tl.play();
  });
}

/** Navigation, Text und Buttons kommen zuletzt. */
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
if (canHover) {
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

/** Schrift so groß setzen, dass die breiteste Zeile genau in die Breite passt. */
export function fitText(el: HTMLElement, width: number, overshoot = 1): void {
  el.style.fontSize = '100px';
  // offsetWidth statt getBoundingClientRect: Der Auftritt vergrößert die Wörter gerade.
  el.style.fontSize = `${Math.floor(((width / el.offsetWidth) * 100 * overshoot) * 10) / 10}px`;
}
