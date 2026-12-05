// Porträt für den Hero vorbereiten: Foto freistellen, Ränder bereinigen, Tiefe schätzen.
//
//   npm run portrait -- <foto> [--crop links,oben,breite,höhe] [--width 1200] [--erode 0.15] [--out out]
//
// Schreibt in den Zielordner (Standard: out):
//   portrait.webp        Foto mit der Maske als Alphakanal, kommt nach src/assets/hero
//   portrait-depth.png   geschätzte Tiefe in Graustufen (hell ist nah), ein Viertel so groß
//   check.png            Foto auf dem Grund des Heros mit Linien alle 5 %, daneben Maske und Tiefe
// dazu die Zwischenstände source.jpg (Ausschnitt), matte.png (Maske) und photo.webp (vor dem Bereinigen).
import { pipeline, RawImage } from '@huggingface/transformers';
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { parseArgs } from 'node:util';

const usage = 'Aufruf: npm run portrait -- <foto> [--crop links,oben,breite,höhe] [--width 1200] [--erode 0.15] [--out out]';
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    crop: { type: 'string' },
    width: { type: 'string', default: '1200' },
    erode: { type: 'string', default: '0.15' },
    out: { type: 'string', default: 'out' },
  },
});
const [input] = positionals;
if (!input) {
  console.error(usage);
  process.exit(1);
}
const out = values.out;
const W = Number(values.width);
mkdirSync(out, { recursive: true });

// 1. Ausschnitt. rotate() richtet Handyfotos nach ihren EXIF-Daten auf.
const source = `${out}/source.jpg`;
let photo = sharp(input).rotate();
if (values.crop) {
  const [left, top, width, height] = values.crop.split(',').map(Number);
  photo = photo.extract({ left, top, width, height });
}
await photo.jpeg({ quality: 95 }).toFile(source);
const meta = await sharp(source).metadata();
const H = Math.round((W * meta.height) / meta.width);
const image = await RawImage.read(source);

// 2. Freistellen mit MODNet: Die Maske wird zum Alphakanal.
console.log('Freistellen …');
const remove = await pipeline('background-removal', 'Xenova/modnet', { dtype: 'fp32' });
const result = await remove(image);
const cut = Array.isArray(result) ? result[0] : result;
const alpha = await sharp(Buffer.from(cut.data), { raw: { width: cut.width, height: cut.height, channels: cut.channels } })
  .extractChannel(3)
  .resize(W, H, { kernel: 'lanczos3' })
  .raw()
  .toBuffer();
await sharp(alpha, { raw: { width: W, height: H, channels: 1 } }).png().toFile(`${out}/matte.png`);
const rgb = await sharp(source).resize(W, H, { kernel: 'lanczos3' }).removeAlpha().raw().toBuffer();
const rgba = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) {
  rgba[i * 4] = rgb[i * 3];
  rgba[i * 4 + 1] = rgb[i * 3 + 1];
  rgba[i * 4 + 2] = rgb[i * 3 + 2];
  rgba[i * 4 + 3] = alpha[i];
}
await sharp(rgba, { raw: { width: W, height: H, channels: 4 } })
  .webp({ quality: 86, alphaQuality: 90 })
  .toFile(`${out}/photo.webp`);

// 3. Ränder bereinigen: In halbdurchsichtigen Pixeln steckt noch Farbe vom alten Hintergrund.
// Sie wird herausgerechnet, mit dem weichgezeichneten Hintergrund ringsum als Schätzung.
// Die Maske wird dabei etwas enger (erode), innen bleibt das Foto, wie es ist.
console.log('Ränder bereinigen …');
const E = Number(values.erode);
const { data } = await sharp(`${out}/photo.webp`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const N = W * H;
const background = Buffer.alloc(N * 3);
const weight = Buffer.alloc(N);
for (let i = 0; i < N; i++) {
  const b = 1 - data[i * 4 + 3] / 255;
  for (let c = 0; c < 3; c++) background[i * 3 + c] = Math.round(data[i * 4 + c] * b);
  weight[i] = Math.round(b * 255);
}
const blurredBackground = await sharp(background, { raw: { width: W, height: H, channels: 3 } }).blur(18).raw().toBuffer();
const blurredWeight = await sharp(weight, { raw: { width: W, height: H, channels: 1 } }).blur(18).raw().toBuffer();
const clean = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) {
  const a = Math.min(1, Math.max(0, (data[i * 4 + 3] / 255 - E) / (1 - E)));
  const w = Math.max(blurredWeight[i], 1) / 255;
  for (let c = 0; c < 3; c++) {
    const I = data[i * 4 + c] / 255;
    const B = blurredBackground[i * 3 + c] / 255 / w;
    const F = a > 0.02 ? (I - (1 - a) * Math.min(B, 1)) / a : I;
    clean[i * 4 + c] = Math.round(255 * Math.min(1, Math.max(0, a < 0.985 ? F : I)));
  }
  clean[i * 4 + 3] = Math.round(a * 255);
}
await sharp(clean, { raw: { width: W, height: H, channels: 4 } })
  .webp({ quality: 86, alphaQuality: 90 })
  .toFile(`${out}/portrait.webp`);

// 4. Tiefe schätzen mit Depth Anything V2. Der Hero berechnet daraus die Flächen fürs Licht.
console.log('Tiefe schätzen …');
const estimate = await pipeline('depth-estimation', 'onnx-community/depth-anything-v2-small', { dtype: 'fp32' });
const { depth } = await estimate(image);
await sharp(Buffer.from(depth.data), { raw: { width: depth.width, height: depth.height, channels: 1 } })
  .resize(Math.round(W / 4), Math.round(H / 4), { fit: 'fill' })
  .blur(1.2)
  .png()
  .toFile(`${out}/portrait-depth.png`);

// 5. Werte für Hero.astro: Scheitel und Kopfmitte aus der Maske, als Anteil von Höhe und Breite.
// Die Kopfmitte zählt nur das obere Stück des Kopfes, damit die Schultern sie nicht verschieben.
const inside = (i) => clean[i * 4 + 3] > 128;
let crown = 0;
while (crown < H && Array.from({ length: W }, (_, x) => inside(crown * W + x)).filter(Boolean).length < W * 0.01) crown++;
let sum = 0;
let count = 0;
for (let y = crown; y < Math.min(H, crown + H * 0.15); y++) {
  for (let x = 0; x < W; x++) {
    if (inside(y * W + x)) {
      sum += x;
      count++;
    }
  }
}

// 6. Prüfbild: Foto auf dem Grund des Heros mit Linien alle 5 %, daneben Maske und Tiefe.
const P = 600;
const PH = Math.round((P * H) / W);
const lines = Array.from({ length: 19 }, (_, k) => {
  const v = (k + 1) * 0.05;
  const y = Math.round(v * PH);
  const strong = (k + 1) % 2 === 0;
  return `<line x1="0" x2="${P}" y1="${y}" y2="${y}" stroke="#6fe9dc" stroke-opacity="${strong ? 0.55 : 0.25}"/>
    <text x="6" y="${y - 4}" font-family="Arial" font-size="15" fill="#6fe9dc">${v.toFixed(2)}</text>`;
}).join('');
const grid = Buffer.from(`<svg width="${P}" height="${PH}" xmlns="http://www.w3.org/2000/svg">${lines}
  <line x1="${P / 2}" x2="${P / 2}" y1="0" y2="${PH}" stroke="#6fe9dc" stroke-opacity="0.25"/></svg>`);
const onGround = await sharp({ create: { width: P, height: PH, channels: 3, background: '#1b163b' } })
  .composite([{ input: await sharp(`${out}/portrait.webp`).resize(P, PH).toBuffer() }, { input: grid }])
  .png()
  .toBuffer();
const matte = await sharp(`${out}/matte.png`).resize(P, PH).png().toBuffer();
const depthView = await sharp(`${out}/portrait-depth.png`).resize(P, PH).png().toBuffer();
await sharp({ create: { width: P * 3, height: PH, channels: 3, background: '#000' } })
  .composite([onGround, matte, depthView].map((input, i) => ({ input, left: i * P, top: 0 })))
  .png()
  .toFile(`${out}/check.png`);

console.log(`
Fertig: ${W} × ${H} px in ${out}/
Vorschläge für Hero.astro:
  crown:  ${(crown / H).toFixed(3)}   (Scheitel)
  center: ${(count ? sum / count / W : 0.5).toFixed(3)}   (Kopfmitte)
Augen (eyes) und Kinn (chin) an den Linien in ${out}/check.png ablesen.`);
