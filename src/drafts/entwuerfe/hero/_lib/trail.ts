// Farbspur: Wo die Linse übers Bild zieht, bleibt ihr weicher Abdruck stehen und verblasst erst
// nach einer Weile. Die Striche werden in jedem Bild neu gezeichnet, so verblassen sie ohne Reste.
// Punkte in Bildanteilen (0 bis 1), der Radius als Anteil der Bildbreite, Zeiten in Sekunden.

export interface TrailOptions {
  /** So lange bleibt ein Strich voll stehen */
  hold: number;
  /** So lange verblasst er danach */
  fade: number;
}

export interface Pen {
  to: (x: number, y: number, t: number) => void;
  /** Absetzen: Der nächste Punkt beginnt einen neuen Strich. */
  lift: () => void;
}

interface Segment {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  t: number;
}

export function createTrail(aspect: number, radius: number, { hold, fade }: TrailOptions) {
  const width = 128;
  const height = Math.round(width / aspect);
  const make = () => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return { canvas, ctx: canvas.getContext('2d')! };
  };
  // Erst harte Striche, dann weichgezeichnet: Der Rand verläuft wie bei der Linse.
  const sharp = make();
  const soft = make();
  let segments: Segment[] = [];
  let clean = false;

  const pen = (): Pen => {
    let last: { x: number; y: number } | null = null;
    return {
      to(x, y, t) {
        // Kleine Schritte zusammenfassen; y zählt in Bildhöhen, darum durch das Seitenverhältnis.
        if (last && Math.hypot(x - last.x, (y - last.y) / aspect) < 0.006) return;
        // Ein einzelner Punkt wird ein kurzer Strich, sonst zeichnet die runde Kappe nichts.
        segments.push({ x0: last?.x ?? x - 0.001, y0: last?.y ?? y, x1: x, y1: y, t });
        if (segments.length > 3000) segments.shift();
        last = { x, y };
      },
      lift() {
        last = null;
      },
    };
  };

  return {
    canvas: soft.canvas,
    pen,
    /** Zeichnet die Fläche neu; false, wenn sie schon leer war und leer bleibt. */
    draw(now: number): boolean {
      segments = segments.filter((s) => now - s.t < hold + fade);
      if (!segments.length && clean) return false;

      const { ctx } = sharp;
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, width, height);
      // Wo sich Striche kreuzen, zählt der hellere: Die Spur wird dort nicht kräftiger.
      ctx.globalCompositeOperation = 'lighten';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // Halbe Stärke dort, wo auch die Linse halb verläuft.
      ctx.lineWidth = radius * 1.45 * width;
      let level = -1;
      for (const s of segments) {
        const k = Math.min(1, Math.max(0, (now - s.t - hold) / fade));
        const g = Math.round(63 * (1 - k * k * (3 - 2 * k))) * 4;
        if (g !== level) {
          if (level >= 0) ctx.stroke();
          level = g;
          ctx.strokeStyle = `rgb(${g}, ${g}, ${g})`;
          ctx.beginPath();
        }
        ctx.moveTo(s.x0 * width, s.y0 * height);
        ctx.lineTo(s.x1 * width, s.y1 * height);
      }
      if (level >= 0) ctx.stroke();

      soft.ctx.fillStyle = '#000';
      soft.ctx.fillRect(0, 0, width, height);
      soft.ctx.filter = `blur(${(radius * 0.13 * width).toFixed(1)}px)`;
      soft.ctx.drawImage(sharp.canvas, 0, 0);
      soft.ctx.filter = 'none';
      clean = !segments.length;
      return true;
    },
  };
}

export type Trail = ReturnType<typeof createTrail>;
