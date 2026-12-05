# Joe Laredo Studio – Website 🐎

Verkaufs-Website für Mixing, Mastering, Sessions und A&R. Astro + Tailwind, statisch, gehostet auf Cloudflare Pages.

## Lokal starten
```bash
npm install
npm run dev      # → http://localhost:4321
npm run build    # baut nach dist/
```

## So änderst du einen Preis
1. Öffne `src/data/services.ts`.
2. Ändere bei dem Paket `price: '79 €'` (oder die Stichpunkte in `bullets`).
3. Speichern, committen, pushen → Cloudflare baut die Seite automatisch neu.

**Wichtig:** Den Preis auch im Stripe Payment Link bzw. im Cal.com-Event anpassen!

## So trägst du Buchungs-Links ein
- **Stripe:** In `src/data/services.ts` bei `link:` den Platzhalter `STRIPE_LINK_...` durch den kompletten Link ersetzen (z. B. `https://buy.stripe.com/abc123`).
- **Cal.com:** Wenn dein Konto + alle Event-Typen (`session-60`, `song-check`, `release-plan`, `erstcall`) angelegt sind, in `src/data/site.ts` `calActive: true` setzen. Weicht dein Benutzername von `joelaredo` ab, die Links in `services.ts` anpassen.
- Solange ein Link fehlt, zeigt der Button automatisch „Bald verfügbar“.

## So tauschst du eine Hörprobe (Tape-Deck)
1. Zwei MP3s (128–192 kbps) nach `public/audio/`: `songname-roh.mp3` und `songname-fertig.mp3`.
   - **Gleiche Länge, exakt gleicher Start** – sonst springt der Song beim Umschalten.
   - Am besten nur einen **Ausschnitt von 30–60 Sek.** (z. B. die Hook): Das Deck lädt die Datei komplett, bevor es losgeht.
   - **Roh nicht künstlich lauter machen:** Die VU-Meter zeigen den echten Pegel – der Unterschied ist Teil der Show.
2. In `src/data/samples.ts` Eintrag anpassen: `slug: 'songname'`, Titel (steht handschriftlich auf der Kassette), Künstler, Genre, Kassettenfarbe (`smoke`, `bone` oder `dusk`).
3. Nur Songs mit Erlaubnis der Künstler.

## Farben & Schriften
Alle Farben und Schriften stehen ganz oben in `src/styles/global.css` (Block `@theme static`).

## Bilder, Video, Schrift
- Hero-Video (optional, läuft gedimmt hinter der 3D-Kassette): `public/media/hero.mp4` (kurz, stumm, < 5 MB) + Standbild `public/media/hero-poster.jpg` hochladen, dann in `src/data/site.ts` `heroVideo: true` setzen.
- Foto „Über mich“: `src/assets/placeholder-portrait.jpg` ersetzen (gleicher Name oder Import in `src/pages/index.astro` ändern). Hochformat 4:5.
- Social-Vorschau: `public/og-image.jpg` (1200 × 630).
- Basement Grotesque: Datei als `public/fonts/BasementGrotesque-Black.woff2` ablegen und den Block in `src/styles/global.css` einkommentieren.

## Texte
- FAQ: `src/data/faq.ts` · Impressum-Daten: `src/data/site.ts` · Seiten: `src/pages/`

## Live (Cloudflare Workers)
Die Seite läuft als Cloudflare Worker **joe-laredo-studio**: <https://joe-laredo-studio.info-yngkid.workers.dev>
- Jeder Push auf `main` baut und veröffentlicht automatisch (`npm run build`, dann `npx wrangler deploy`).
- Einstellungen stehen in `wrangler.jsonc` (liefert nur den Ordner `dist` aus).
- Eigene Domain: Cloudflare → Workers & Pages → joe-laredo-studio → **Settings → Domains & Routes → Add → Custom domain**. Danach `url` in `src/data/site.ts` auf die Domain setzen.
- Web Analytics (cookielos): Cloudflare → Workers & Pages → joe-laredo-studio → Settings → Observability / Web Analytics aktivieren.
- Wenn Impressum, Datenschutz, AGB und Widerruf fertig sind: `launchReady: true` in `src/data/site.ts` → Google darf die Seite indexieren.

Stripe: In jedem Payment Link unter „Nach der Zahlung“ → Weiterleitung auf `https://<domain>/danke?paket=<id>` (IDs: `mastering`, `mixing`, `mix-master`, `ep`).
