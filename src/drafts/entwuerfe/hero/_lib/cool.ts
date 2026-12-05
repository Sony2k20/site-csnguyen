// Kühle Farbwelt der zweiten Runde: Nachtblau als Grund, Türkis als Akzent, Weiß für Schrift.
export const cool = {
  night: ['#10223a', '#0c1b2f', '#091423', '#060e19'],
  lit: '#1d4c66',
  light: ['#dcfffb', '#2fc9c0'],
  ink: '#eef6fa',
  accent: '#40dacb',
  onAccent: '#03151b',
  logo: ['#ebfffd', '#92f1e7', '#2fb9c2', '#1d5b86'],
} as const;

/** Dieselben Töne für three.js und Shader. */
export const tone = {
  bg: '#060e19',
  navy: '#0d1b2e',
  deep: '#14304d',
  blue: '#1f56b8',
  steel: '#3b6d93',
  turquoise: '#40dacb',
  ice: '#e6fbff',
} as const;
