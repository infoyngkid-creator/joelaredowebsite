# Joe Laredo Studio – Website

Statische Verkaufs-Website (Mixing, Mastering, Sessions, A&R) für Joe Laredo (Lars), Bremen. Sprache: Deutsch.

- Stack: Astro 7, Tailwind 4 (Design-Tokens/Farben/Schriften nur in `src/styles/global.css` → `@theme static`), TypeScript. Hosting: Cloudflare Workers „joe-laredo-studio“ (statische Assets, `wrangler.jsonc`), Auto-Deploy bei Push auf `main`. Live: https://joe-laredo-studio.info-yngkid.workers.dev
- Alle Preise/Links NUR in `src/data/services.ts`. Seitendaten/Impressum in `src/data/site.ts`. Cal.com-Buttons erst aktiv mit `site.calActive = true`.
- Zahlung: Stripe Payment Links (Platzhalter `STRIPE_LINK_*` → Button „Bald verfügbar“). Termine: Cal.com-Popup, Skript lädt erst beim Klick.
- Kleinunternehmer § 19 UStG: Preise ohne MwSt., Hinweis (`vat`) muss sichtbar bleiben.
- Schriften lokal (`public/fonts`), keine Google Fonts, keine Tracking-Pixel, keine Cookies.

## Harte Regeln
- Keine Preise, Kundenstimmen, Zahlen, Referenzen oder Rechtstexte erfinden → Platzhalter + TODO.
- Nichts deployen, keine Konten anlegen, nichts kaufen ohne OK von Lars.
- Keine Geheimnisse ins Repo. EPK-Repo (joe-laredo-movies) nicht anfassen.
- Version 2 (Unterseiten, Blog, /en, Kundenstimmen) erst, wenn Lars es sagt.
- Qualität: Lighthouse mobil Performance ≥ 90, Accessibility ≥ 95; Buttons ≥ 44 px; externe Links `rel="noopener"`.
