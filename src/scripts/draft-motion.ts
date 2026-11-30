// Bewegung der Entwürfe. Grundsatz: pro Moment ändert sich nur eine Sache.
// Ohne Skript und bei „Bewegung reduzieren“ steht die Seite vollständig da;
// dieses Skript setzt Startzustände erst, kurz bevor es sie animiert.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
const reduceMotion =
  window.matchMedia('(prefers-reduced-motion: reduce)').matches || root.classList.contains('no-motion');
const INTRO_KEY = 'csn-intro-seen';

const qs = <T extends Element = HTMLElement>(sel: string, scope: ParentNode = document) =>
  scope.querySelector<T>(sel);
const qsa = <T extends Element = HTMLElement>(sel: string, scope: ParentNode = document) =>
  Array.from(scope.querySelectorAll<T>(sel));

// ---------- Uhrzeit in Dresden ----------

function startClock() {
  const clocks = qsa('[data-clock]');
  if (!clocks.length) return;
  // en-GB statt en: 24-Stunden-Format und „CET“ statt „GMT+1“.
  const format = new Intl.DateTimeFormat(root.lang === 'en' ? 'en-GB' : 'de-DE', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: 'Europe/Berlin',
    timeZoneName: 'short',
  });
  const tick = () => {
    const text = format.format(new Date());
    clocks.forEach((el) => (el.textContent = text));
  };
  tick();
  window.setInterval(tick, 15_000);
}

startClock();

// ---------- Handgezeichnete Striche ----------

function hideScribble(svg: Element | null) {
  if (!svg) return;
  gsap.set(qsa('path', svg), { strokeDashoffset: 1 });
}

function drawScribble(svg: Element | null, duration = 0.6) {
  const tl = gsap.timeline();
  if (!svg) return tl;
  qsa('path', svg).forEach((path, i) => {
    tl.to(path, { strokeDashoffset: 0, duration: i === 0 ? duration : duration * 0.45, ease: 'power2.inOut' });
  });
  return tl;
}

if (!reduceMotion) {
  // ---------- Weiches Scrollen ----------
  const lenis = new Lenis({ autoRaf: false, anchors: true, lerp: 0.12 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // ---------- Hero: Name steigt auf, dann der Rest, dann der Strich ----------
  const heroWords = qsa('[data-enter-word]');
  const heroItems = qsa('[data-enter-item]');
  const heroMedia = qs('[data-enter-media] img');
  const heroScribble = qs('.hero [data-scribble]');

  // y: 0 überschreibt den CSS-Startversatz, den GSAP sonst als zusätzlichen Pixelwert übernimmt.
  gsap.set(heroWords, { y: 0, yPercent: 118 });
  gsap.set(heroItems, { autoAlpha: 0, y: 12, yPercent: 0 });
  hideScribble(heroScribble);
  root.classList.add('enter-ready');

  const heroTl = gsap.timeline({ paused: true });
  heroTl
    .to(heroWords, { yPercent: 0, duration: 0.7, ease: 'power4.out', stagger: 0.08 }, 0)
    .to(heroItems, { autoAlpha: 1, y: 0, duration: 0.52, ease: 'power3.out', stagger: 0.06 }, 0.42)
    .add(drawScribble(heroScribble, 0.65), 1.05);
  if (heroMedia) {
    heroTl.fromTo(heroMedia, { scale: 1.05 }, { scale: 1, duration: 1.1, ease: 'power4.out' }, 0);
  }

  // ---------- Intro: Gruß steigt auf, dann hebt sich die Fläche ----------
  const intro = qs('[data-intro]');
  if (intro && root.classList.contains('has-intro')) {
    const word = qs('[data-intro-word]', intro);
    const skip = qs<HTMLButtonElement>('[data-intro-skip]', intro);
    lenis.stop();
    document.body.style.overflow = 'hidden';
    gsap.set(word, { y: 0, yPercent: 118 });
    root.classList.add('intro-ready');

    let revealed = false;
    const reveal = () => {
      if (revealed) return;
      revealed = true;
      heroTl.play();
    };

    const finish = () => {
      root.classList.add('intro-done');
      document.body.style.overflow = '';
      lenis.start();
      try {
        sessionStorage.setItem(INTRO_KEY, '1');
      } catch {
        /* Speicher gesperrt: Intro läuft dann beim nächsten Laden wieder */
      }
      window.removeEventListener('keydown', onKey);
    };

    const introTl = gsap.timeline({ onComplete: finish });
    introTl
      .to(word, { yPercent: 0, duration: 0.7, ease: 'power4.out' })
      .to(intro, { yPercent: -100, duration: 0.75, ease: 'power3.inOut' }, '+=0.35')
      .add(reveal, '-=0.4');

    const skipIntro = () => introTl.progress(1);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') skipIntro();
    };
    skip?.addEventListener('click', skipIntro);
    window.addEventListener('keydown', onKey);
  } else {
    heroTl.play();
  }

  // ---------- Statement: Wörter leuchten nacheinander auf ----------
  const statementWords = qsa('[data-word]');
  const statementText = qs('.statement__text');
  if (statementText && statementWords.length) {
    gsap.set(statementWords, { opacity: 0.2 });
    gsap.to(statementWords, {
      opacity: 1,
      ease: 'none',
      stagger: 0.1,
      scrollTrigger: {
        trigger: statementText,
        start: 'top 78%',
        end: 'bottom 45%',
        scrub: 0.4,
      },
    });
  }

  // ---------- Schwerpunkte: die Linie über jeder Zeile zieht sich auf ----------
  qsa('[data-rule]').forEach((rule) => {
    gsap.fromTo(
      rule,
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: 1.1,
        ease: 'power3.inOut',
        scrollTrigger: { trigger: rule.parentElement, start: 'top 88%', once: true },
      },
    );
  });

  // ---------- Über mich: das Foto entwickelt sich in Farbe ----------
  const developImg = qs('[data-develop] img');
  if (developImg) {
    gsap.fromTo(
      developImg,
      { filter: 'grayscale(1) contrast(0.92) brightness(1.04)' },
      {
        filter: 'grayscale(0) contrast(1) brightness(1)',
        duration: 1.6,
        ease: 'power2.out',
        scrollTrigger: { trigger: developImg, start: 'top 62%', once: true },
      },
    );
  }

  // ---------- Kontakt: der Pfeil wird zur E-Mail gezeichnet ----------
  const contactArrow = qs('.contact__arrow');
  if (contactArrow) {
    hideScribble(contactArrow);
    ScrollTrigger.create({
      trigger: '.contact__reach',
      start: 'top 82%',
      once: true,
      onEnter: () => drawScribble(contactArrow, 0.8),
    });
  }

  document.fonts.ready.then(() => ScrollTrigger.refresh());
}
