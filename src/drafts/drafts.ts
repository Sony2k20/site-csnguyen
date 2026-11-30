// Die drei Startseiten-Entwürfe. Sie teilen Inhalte und Komponenten,
// nur das Theme (Farben, Display-Schrift, Hell/Dunkel) unterscheidet sich.
// Nach der Entscheidung bleibt ein Theme übrig, dieser Ordner wird aufgelöst.

export const draftIds = ['a', 'b', 'c'] as const;
export type DraftId = (typeof draftIds)[number];

export interface Draft {
  id: DraftId;
  name: string;
  scheme: string;
  display: string;
  accent: string;
  accentHex: string;
}

export const drafts: Record<DraftId, Draft> = {
  a: {
    id: 'a',
    name: 'Entwurf A',
    scheme: 'Komplett dunkel',
    display: 'Gloock (Serifen)',
    accent: 'Zinnoberrot',
    accentHex: '#ff5a26',
  },
  b: {
    id: 'b',
    name: 'Entwurf B',
    scheme: 'Dunkles Intro, helle Abschnitte',
    display: 'Big Shoulders Display (schmale Grotesk)',
    accent: 'Kugelschreiberblau',
    accentHex: '#2440d6',
  },
  c: {
    id: 'c',
    name: 'Entwurf C',
    scheme: 'Dunkles Intro, helle Abschnitte',
    display: 'Gloock (Serifen)',
    accent: 'Tintengrün',
    accentHex: '#1d5b3e',
  },
};
