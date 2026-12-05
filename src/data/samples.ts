/**
 * Vorher/Nachher-Hörproben.
 * Dateien: /public/audio/{slug}-roh.mp3 und /public/audio/{slug}-fertig.mp3 (MP3, 128–192 kbps).
 * TODO(Lars): echte Songs (mit Erlaubnis der Künstler) eintragen. Aktuell Platzhalter-Töne.
 */
export type Sample = { slug: string; title: string; artist?: string; genre: string };

export const samples: Sample[] = [
  { slug: 'sample-1', title: 'Platzhalter-Song 1', genre: 'TODO: Genre' },
  { slug: 'sample-2', title: 'Platzhalter-Song 2', genre: 'TODO: Genre' },
  { slug: 'sample-3', title: 'Platzhalter-Song 3', genre: 'TODO: Genre' },
];
