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

## So gehst du live (Cloudflare Pages)
1. Auf <https://dash.cloudflare.com> → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Repo `joelaredowebsite` auswählen, Branch `main`.
3. Framework preset: **Astro** · Build command: `npm run build` · Output directory: `dist`.
4. **Save and Deploy** → Seite läuft unter `https://<projekt>.pages.dev`.
5. Domain: Projekt → **Custom domains** → Domain eintragen, den DNS-Anweisungen folgen.
6. Projekt → **Metrics** → **Web Analytics** aktivieren (cookielos).
7. Danach `url` in `src/data/site.ts` auf die echte Domain setzen.
8. Wenn Impressum, Datenschutz, AGB und Widerruf fertig sind: `launchReady: true` in `src/data/site.ts` → Google darf die Seite indexieren.

Stripe: In jedem Payment Link unter „Nach der Zahlung“ → Weiterleitung auf `https://<domain>/danke?paket=<id>` (IDs: `mastering`, `mixing`, `mix-master`, `ep`).
