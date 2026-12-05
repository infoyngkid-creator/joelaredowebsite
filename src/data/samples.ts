/**
 * Vorher/Nachher-Hörproben fürs Tape-Deck.
 * Dateien: /public/audio/{slug}-roh.mp3 und /public/audio/{slug}-fertig.mp3
 *  - MP3, 128–192 kbps, beide Versionen gleich lang und exakt gleicher Start.
 *  - Am besten ein Ausschnitt von 30–60 Sek. (z. B. Hook) → lädt schnell am Handy.
 * shell: Farbe der Kassette ('smoke' | 'bone' | 'dusk').
 * TODO(Lars): echte Songs (mit Erlaubnis der Künstler) eintragen. Aktuell Platzhalter-Beats.
 */
export type Sample = {
  slug: string;
  title: string;
  artist?: string;
  genre: string;
  shell?: 'smoke' | 'bone' | 'dusk';
};

export const samples: Sample[] = [
  { slug: 'sample-1', title: 'Platzhalter 1', genre: 'TODO: Genre', shell: 'smoke' },
  { slug: 'sample-2', title: 'Platzhalter 2', genre: 'TODO: Genre', shell: 'bone' },
  { slug: 'sample-3', title: 'Platzhalter 3', genre: 'TODO: Genre', shell: 'dusk' },
];
