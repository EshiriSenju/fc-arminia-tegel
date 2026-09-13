# F.C. Arminia Tegel 1977 e.V. — Website

Moderne, responsive Vereinswebsite für F.C. Arminia Tegel 1977 e.V., gebaut mit Next.js 15, Tailwind CSS v4 und Sanity CMS.

## Tech Stack

- **Frontend:** Next.js 15 (App Router), TypeScript, Tailwind CSS v4
- **CMS:** Sanity v3 (Cloud Studio unter `/studio`)
- **Deployment:** Vercel + Sanity Cloud
- **Kontaktformular:** Resend

## Lokale Entwicklung

```bash
npm install
npm run dev
```

Die Website läuft unter [http://localhost:3000](http://localhost:3000).

Ohne Sanity-Konfiguration werden Fallback-Daten aus dem lokalen Content-Layer verwendet (siehe **`docs/CONTENT-ARCHITECTURE.md`**).

## Content & Datenarchitektur

Club-Inhalte (Mannschaften, Trainer, News, Sponsoren, Vorstand, …) sind von der UI getrennt:

- **Daten:** `lib/data/*`
- **Zugriff:** `lib/content/*` (Pages/Components importieren von `@/lib/content`)
- **Geplant:** Supabase ersetzt später die Datenquelle, nicht die Frontend-Komponenten

**Wichtig:** Vor Änderungen an Teams, Trainern, News oder Sponsoren → [`docs/CONTENT-ARCHITECTURE.md`](docs/CONTENT-ARCHITECTURE.md) lesen.

## Umgebungsvariablen

Kopiere `.env.example` nach `.env.local` und trage die Werte ein:

```env
NEXT_PUBLIC_SANITY_PROJECT_ID=dein-projekt-id
NEXT_PUBLIC_SANITY_DATASET=production
SANITY_API_TOKEN=dein-token
RESEND_API_KEY=dein-resend-key
CONTACT_EMAIL=geschaeftsstelle.Arminia-Tegel77@outlook.com
NEXT_PUBLIC_SITE_URL=https://deine-domain.de
MAINTENANCE_MODE=false
```

## Kontaktformular (Resend)

Das Formular auf `/kontakt` sendet E-Mails über [Resend](https://resend.com) an die Geschäftsstelle.

### 1. Resend-Konto anlegen

1. Registrieren auf [resend.com](https://resend.com) (Free-Tier reicht: 3.000 E-Mails/Monat)
2. **API Keys** → Create API Key → Key kopieren
3. In `.env.local` eintragen:
   ```env
   RESEND_API_KEY=re_xxxxxxxx
   CONTACT_EMAIL=geschaeftsstelle.Arminia-Tegel77@outlook.com
   ```

### 2. Domain verifizieren (für Produktion)

Domain **`arminia-tegel77.de`** muss in Resend verifiziert sein (DKIM + send-CNAME).

Vercel-Umgebungsvariablen (Production):

```env
RESEND_API_KEY=re_xxxxxxxx
CONTACT_EMAIL=geschaeftsstelle.Arminia-Tegel77@outlook.com
RESEND_FROM=F.C. Arminia Tegel <website@arminia-tegel77.de>
```

### 3. Lokal testen

```bash
npm run dev
```

`/kontakt` öffnen, Formular absenden. Bei Erfolg erscheint „Nachricht gesendet“ und die E-Mail landet in `CONTACT_EMAIL`.

Ohne `RESEND_API_KEY` zeigt das Formular eine Fehlermeldung (kein stilles Wegwerfen mehr).

## Sanity CMS einrichten

1. Erstelle ein Projekt auf [sanity.io](https://www.sanity.io)
2. Trage `NEXT_PUBLIC_SANITY_PROJECT_ID` und `SANITY_API_TOKEN` in `.env.local` ein
3. Öffne `/studio` im Browser
4. Erstelle unter „Seiteneinstellungen" das Singleton-Dokument
5. Lade Inhalte (Beiträge, Termine, Mannschaften) hoch

## Wartungsmodus

Aktivieren via:
- Umgebungsvariable: `MAINTENANCE_MODE=true`
- Oder im CMS: Seiteneinstellungen → Wartungsmodus aktiv

`/studio` und `/api` bleiben erreichbar.

## Deployment (Vercel)

1. Repository mit Vercel verbinden
2. Umgebungsvariablen setzen
3. Deploy auslösen
4. Domain verknüpfen

## Seitenstruktur

| Route | Beschreibung |
|-------|-------------|
| `/` | Startseite |
| `/aktuelles` | News-Übersicht |
| `/mannschaften` | Mannschaften |
| `/verein` | Vereinsinfos |
| `/kontakt` | Kontaktformular |
| `/mitmachen` | Mitmachen-Seite |
| `/impressum` | Impressum (Platzhalter) |
| `/datenschutz` | Datenschutz (Platzhalter) |
| `/studio` | Sanity CMS Admin |

## Assets

Club-Assets liegen in `public/assets/`:
- `logo-white.png` — Vereinswappen
- `banner.png` — Hero-Hintergrund
- `trainer-placeholder.png` — Platzhalterbild

## Rechtliches

Impressum und Datenschutzerklärung enthalten Platzhaltertexte. Bitte durch rechtlich geprüfte Texte ersetzen (via CMS oder direkt im Code).
