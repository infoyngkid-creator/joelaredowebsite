/**
 * ALLE Preise und Buchungs-Links nur hier pflegen.
 *
 * link:
 *  - cta 'stripe'  → kompletter Stripe Payment Link, z. B. "https://buy.stripe.com/abc123"
 *  - cta 'cal' / 'cal-free' → Cal.com-Pfad "benutzer/event", z. B. "joelaredo/session-60"
 *
 * Solange ein Stripe-Link noch "STRIPE_LINK_..." heißt (oder leer ist) bzw.
 * site.calActive false ist, zeigt der Button automatisch "Bald verfügbar".
 */
export type Service = {
  id: string;
  name: string;
  price: string; // Anzeige, z. B. "99 €"
  priceNote?: string; // z. B. "ab", "/Monat"
  bullets: string[];
  cta: 'stripe' | 'cal' | 'cal-free';
  link: string; // Stripe Payment Link oder Cal.com-Event-Slug
  highlight?: boolean;
  category: 'audio' | 'session' | 'artist';
};

export const services: Service[] = [
  { id: 'mastering', name: 'Mastering', price: '25 €', category: 'audio', cta: 'stripe',
    bullets: ['1 fertiger Stereo-Mix', 'Laut & sauber für Streaming', '1 Korrektur', 'Lieferung in 3–5 Tagen'],
    link: 'STRIPE_LINK_MASTERING' },
  { id: 'mixing', name: 'Mixing', price: '79 €', category: 'audio', cta: 'stripe',
    bullets: ['Bis 30 Spuren', '2 Korrekturen', 'Lieferung in 5–7 Tagen'],
    link: 'STRIPE_LINK_MIXING' },
  { id: 'mix-master', name: 'Mix + Master', price: '99 €', category: 'audio', cta: 'stripe', highlight: true,
    bullets: ['Mixing + Mastering', '2 Korrekturen', 'Release-ready'],
    link: 'STRIPE_LINK_MIXMASTER' },
  { id: 'ep', name: 'EP-Paket', price: '349 €', category: 'audio', cta: 'stripe',
    bullets: ['4 Songs Mix + Master', 'Einheitlicher Sound', '2 Korrekturen je Song'],
    link: 'STRIPE_LINK_EP' },
  { id: 'session', name: '1:1 Session online', price: '39 €', category: 'session', cta: 'cal',
    bullets: ['60 Min. live per Video', 'Mix zusammen machen oder Coaching'],
    link: 'joelaredo/session-60' },
  { id: 'song-check', name: 'Song-Check (A&R)', price: '29 €', category: 'artist', cta: 'cal',
    bullets: ['Ehrliches Feedback zu Song & Sound', 'Release-Chancen', 'Wird beim Mix angerechnet'],
    link: 'joelaredo/song-check' },
  { id: 'release-plan', name: 'Release-Plan (A&R)', price: '149 €', category: 'artist', cta: 'cal',
    bullets: ['90 Min.', 'Release-Strategie, Content, Playlists, Branding'],
    link: 'joelaredo/release-plan' },
  { id: 'management', name: 'Artist-Management', price: '199 €', priceNote: 'ab /Monat', category: 'artist', cta: 'cal-free',
    bullets: ['Monatliche Betreuung', 'Nur nach Erstgespräch'],
    link: 'joelaredo/erstcall' },
];

export const extras = { express: '+20 € (Lieferung in 48 h)' };
export const vat = 'Alle Preise ohne MwSt. Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.';

/** Kostenloser Erstcall (20 Min.) – wird im A&R-Bereich genutzt. */
export const erstcallLink = 'joelaredo/erstcall';

export const categories: { id: Service['category']; title: string; intro: string }[] = [
  { id: 'audio', title: 'Audio', intro: 'Mixing & Mastering – du schickst die Spuren, ich schick dir den fertigen Song.' },
  { id: 'session', title: 'Sessions', intro: 'Live zusammen am Mix arbeiten oder dein Wissen leveln.' },
  { id: 'artist', title: 'Artist-Services', intro: 'Feedback, Strategie und Begleitung für dein Release.' },
];

export const getService = (id: string) => services.find((s) => s.id === id);

/** Preis als Zahl (für JSON-LD), z. B. "349 €" → 349 */
export const priceNumber = (price: string) => Number(price.replace(/[^\d,]/g, '').replace(',', '.'));
