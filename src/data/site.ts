/**
 * Zentrale Seiten-Daten. Leere Felder ("") füllt Lars aus.
 * Alles mit TODO muss vor dem Livegang geprüft werden.
 */
export const site = {
  name: 'Joe Laredo Studio',
  // TODO(Lars): echte Domain eintragen, sobald gekauft (z. B. https://joelaredo-studio.de).
  // Bis dahin die workers.dev-Adresse von Cloudflare.
  url: 'https://joe-laredo-studio.info-yngkid.workers.dev',
  title: 'Mixing & Mastering online – Joe Laredo Studio Bremen',
  description:
    'Mixing, Mastering, 1:1-Sessions und A&R aus Bremen. Online, schnell, fair – dein Song wird release-ready. Pakete direkt buchen und bezahlen.',
  city: 'Bremen',
  // TODO(Lars): eigene Studio-Mail? Aktuell die öffentliche Mail aus dem EPK.
  email: 'joe.laredo@outlook.com',

  /**
   * Cal.com: erst auf true setzen, wenn das Cal.com-Konto "joelaredo" und die
   * Event-Typen (siehe services.ts) wirklich existieren. Solange false,
   * zeigen alle Termin-Buttons "Bald verfügbar".
   */
  calActive: false,

  /**
   * Erst auf true setzen, wenn Impressum, Datenschutz, AGB und Widerruf fertig sind.
   * Solange false: Suchmaschinen sollen die Seite nicht indexieren (noindex + robots.txt).
   */
  launchReady: false,

  /** Hero-Video: /public/media/hero.mp4 + hero-poster.jpg hochladen, dann auf true setzen. */
  heroVideo: false,
  calOrigin: 'https://app.cal.com',

  social: {
    instagram: 'https://www.instagram.com/joelaredo_/',
    tiktok: 'https://www.tiktok.com/@joelaredo_',
    youtube: 'https://www.youtube.com/@Joelaredo_m',
    epk: 'https://infoyngkid-creator.github.io/joe-laredo-movies/',
  },

  /** Impressum – Pflichtangaben nach § 5 DDG. Lars füllt aus. */
  impressum: {
    name: '', // TODO: Vor- und Nachname
    businessName: 'Joe Laredo Studio',
    street: '', // TODO: Straße + Hausnummer (ladungsfähige Anschrift, kein Postfach)
    zip: '', // TODO
    city: '', // TODO
    email: '', // TODO: Kontakt-Mail (Pflicht)
    phone: '', // optional
    vatId: '', // USt-IdNr., falls vorhanden – sonst leer lassen (Kleinunternehmer)
  },
};
