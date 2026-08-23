import { Button } from "@/components/ui/Button";
import { CLUB_EINTRITTSMAPPE_URL, CLUB_OFFICE_LABEL } from "@/lib/club";
import { fallbackSiteSettings } from "@/lib/data/fallback";

export function MitgliedschaftContent() {
  const settings = fallbackSiteSettings;

  return (
    <div className="space-y-6 text-muted leading-relaxed">
      <p>
        Dir hat das Probetraining gefallen? Das freut uns — denn jeder ist bei uns herzlich
        willkommen. Oder du möchtest einfach nur Mitglied des F.C. Arminia Tegel 1977 e.V. werden
        und den Verein unterstützen?
      </p>

      <p className="font-display text-xl font-bold uppercase text-navy">
        Werde ein Teil unserer Arminia-Familie
      </p>

      <p>
        Dank zukünftiger Mitglieder wie dir haben wir die Möglichkeit, unseren Mitgliedern einen
        großen Teil zurückzugeben und euch viele Vorteile zu bieten.
      </p>

      <div className="card-light p-6 md:p-8 border-l-4 border-l-club-blue bg-club-tint/40">
        <p className="text-label text-club-blue mb-2">Wichtiger Hinweis vor dem Antrag</p>
        <p className="text-sm text-navy font-medium mb-3">
          Die Eintrittsmappe darf erst eingereicht werden, wenn die zuständige Trainerin bzw. der
          zuständige Trainer dies ausdrücklich bestätigt hat.
        </p>
        <p className="text-sm">
          Eltern und Erziehungsberechtigte sollten daher vorab unbedingt ein{" "}
          <strong className="text-navy">Probetraining</strong> absolviert und{" "}
          <strong className="text-navy">mit der jeweiligen Trainerin bzw. dem Trainer Rücksprache</strong>{" "}
          gehalten haben. Bitte reiche die Unterlagen erst ein, wenn du die Bestätigung erhalten hast.
        </p>
      </div>

      <p>
        Wenn alles geklärt ist, lade die Eintrittsmappe über den Button unten herunter und fülle die
        einzelnen Seiten vollständig aus.
      </p>

      <div className="card-light p-6 md:p-8 not-prose">
        <p className="text-label text-club-blue mb-3">Eintrittsmappe</p>
        <p className="text-sm text-muted mb-5">
          Lade die Eintrittsmappe herunter, fülle alle Seiten vollständig aus und reiche sie bei uns
          ein — erst nach bestätigtem Probetraining und ausdrücklicher Rückmeldung der Trainerin
          bzw. des Trainers.
        </p>
        <Button href={CLUB_EINTRITTSMAPPE_URL} external size="lg">
          Eintrittsmappe herunterladen →
        </Button>
      </div>

      <div className="card-light p-6 md:p-8 space-y-4">
        <p className="text-label text-club-blue">So reichst du die Unterlagen ein</p>
        <ul className="space-y-3 text-sm">
          <li className="flex gap-3">
            <span className="font-display font-bold text-club-blue shrink-0">01</span>
            <span>
              Probetraining absolvieren und die Bestätigung der zuständigen Trainerin bzw. des
              Trainers einholen.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-display font-bold text-club-blue shrink-0">02</span>
            <span>
              Wirf die ausgefüllte Mappe mit einem Foto in unseren Briefkasten in der{" "}
              <strong className="text-navy">{CLUB_OFFICE_LABEL}</strong> an der{" "}
              {settings.address}, {settings.postalCode} {settings.city}. Der Briefkasten ist immer
              frei zugänglich.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-display font-bold text-club-blue shrink-0">03</span>
            <span>
              Oder sende uns die Eintrittsmappe als PDF an{" "}
              <a
                href={`mailto:${settings.email}`}
                className="text-club-blue hover:text-club-blue-dark underline break-all"
              >
                {settings.email}
              </a>
              .
            </span>
          </li>
        </ul>
      </div>

      <div className="card-light p-6 border-l-4 border-l-club-blue">
        <p className="text-label text-club-blue mb-2">Geschäftsstelle</p>
        <p className="text-sm">
          Solltest du Fragen haben oder Hilfe beim Ausfüllen brauchen, sind wir gern persönlich in
          der {CLUB_OFFICE_LABEL} am Dienstag oder Donnerstag von 17:30 Uhr bis 20:00 Uhr für dich da.
        </p>
      </div>

      <p>
        Wir freuen uns auf eine schöne Zeit mit dir und darauf, dich als neues Vereinsmitglied bei
        Arminia Tegel begrüßen zu dürfen!
      </p>

      <div className="pt-4 flex flex-wrap gap-4">
        <Button href="/kontakt" variant="ghost" size="md">
          Fragen? Kontakt aufnehmen →
        </Button>
        <Button href="/mitmachen" variant="ghost" size="md">
          Weitere Wege mitzumachen →
        </Button>
      </div>
    </div>
  );
}
