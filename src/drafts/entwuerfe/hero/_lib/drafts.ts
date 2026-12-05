// Die Hero-Entwürfe, in der Reihenfolge der Umschaltleiste. Die neueste Runde steht vorn.
export const drafts = [
  {
    slug: '4a-spur',
    label: '4A',
    name: 'Spur',
    round: 4,
    note: 'Schwarzweiß auf Nachtblau mit Lila-Stich. Die Farblinse aus 3C zieht eine Spur hinter sich her, die langsam verblasst. Der Kopf bleibt still.',
  },
  { slug: '3a-licht', label: '3A', name: 'Licht', round: 3, note: 'Echtes Porträt in Schwarzweiß. Das Licht geht von oben an, der Kopf dreht sich leicht zur Maus.' },
  { slug: '3b-farbe', label: '3B', name: 'Farbe', round: 3, note: 'Echtes Porträt in Farbe, kommt aus der Unschärfe nach vorn. Ein weiches Licht folgt der Maus.' },
  { slug: '3c-linse', label: '3C', name: 'Linse', round: 3, note: 'Echtes Porträt in Schwarzweiß. Unter der Maus zeigt es seine Farben.' },
  {
    slug: '2a-gesicht',
    label: '2A',
    name: 'Gesicht',
    round: 2,
    note: 'Dein Foto in waagerechten Streifen, die sich beim Laden zusammensetzen. Licht und Linien folgen der Maus.',
  },
  { slug: '2b-saeule', label: '2B', name: 'Säule', round: 2, note: 'Gedrehte Scheiben stapeln sich zu einer Spirale, die sich mit der Maus mitdreht.' },
  { slug: '2c-band', label: '2C', name: 'Band', round: 2, note: 'Ein Seidenband in Blau und Türkis zeichnet sich ein und wellt sich unter der Maus.' },
  { slug: '1b-mosaik', label: '1B', name: 'Mosaik, ruhig', round: 2, note: 'Fünf ruhige Felder in Blau und Türkis rasten um dein Zeichen ein.' },
  { slug: '1-mosaik', label: '1', name: 'Mosaik', round: 1, note: 'Neun gemalte Felder fliegen heran und rasten um dein Zeichen ein.' },
  { slug: '2-figur', label: '2', name: 'Figur', round: 1, note: 'Einzelne Scheiben stapeln sich zu einer Büste vor deinem Namen.' },
] as const;

/** Aus der Auswahl genommen, nur noch über ihre Adresse erreichbar. */
export const archived = [
  { slug: '3-zeichen', name: 'Zeichen' },
  { slug: '4-seide', name: 'Seide' },
  { slug: '5-ringe', name: 'Ringe' },
] as const;

export type DraftSlug = (typeof drafts)[number]['slug'] | (typeof archived)[number]['slug'];
