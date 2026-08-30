import { Button } from "@/components/ui/Button";
import { CLUB_EINTRITTSMAPPE_URL, CLUB_OFFICE_LABEL } from "@/lib/club";
import { fallbackSiteSettings } from "@/lib/data/fallback";

export function MitgliedschaftContent() {
  const settings = fallbackSiteSettings;

  return (
    <div className="space-y-6 text-muted leading-relaxed">
      <p>
        Du möchtest nach dem Probetraining Mitglied werden? Dann gibt es einen wichtigen Schritt vor
        dem Antrag: die Freigabe durch die zuständige Trainerin bzw. den zuständigen Trainer.
      </p>

      <div className="card-light p-6 md:p-8 border-l-4 border-l-club-blue bg-club-tint/40">
        <p className="text-label text-club-blue mb-2">Wichtig</p>
        <p className="text-sm text-navy">
          Die Eintrittsmappe bitte erst nach dem Probetraining und der ausdrücklichen Freigabe durch
          die zuständige Trainerin bzw. den zuständigen Trainer ausfüllen und einreichen. Anträge
          ohne vorherige Freigabe können wir nicht bearbeiten.
        </p>
      </div>

      <p className="font-display text-xl font-bold uppercase text-navy">So funktioniert die Aufnahme</p>

      <div className="card-light p-6 md:p-8 space-y-4">
        <p className="text-label text-club-blue">In vier Schritten</p>
        <ul className="space-y-4 text-sm">
          <li className="flex gap-3">
            <span className="font-display font-bold text-club-blue shrink-0 w-7">01</span>
            <div>
              <p className="font-semibold text-navy">Probetraining</p>
              <p className="mt-0.5">
                Kontakt über die Mannschaftsseite oder die Geschäftsstelle.
              </p>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="font-display font-bold text-club-blue shrink-0 w-7">02</span>
            <div>
              <p className="font-semibold text-navy">Freigabe durch Trainer/in</p>
              <p className="mt-0.5">
                Die Trainerin bzw. der Trainer bestätigt die Aufnahme ins Team. Erst danach geht es
                mit dem Antrag weiter.
              </p>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="font-display font-bold text-club-blue shrink-0 w-7">03</span>
            <div>
              <p className="font-semibold text-navy">Eintrittsmappe ausfüllen und unterschreiben</p>
              <p className="mt-0.5">Vollständig ausfüllen, inklusive Foto.</p>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="font-display font-bold text-club-blue shrink-0 w-7">04</span>
            <div>
              <p className="font-semibold text-navy">Antrag einreichen</p>
              <p className="mt-0.5">
                Ausgefüllte Mappe mit Foto in den Briefkasten der{" "}
                <strong className="text-navy">{CLUB_OFFICE_LABEL}</strong> werfen ({settings.address},{" "}
                {settings.postalCode} {settings.city}). Oder als PDF an{" "}
                <a
                  href={`mailto:${settings.email}`}
                  className="text-club-blue hover:text-club-blue-dark underline break-all"
                >
                  {settings.email}
                </a>
                .
              </p>
            </div>
          </li>
        </ul>
      </div>

      <div className="card-light p-6 md:p-8 not-prose">
        <p className="text-label text-club-blue mb-3">Eintrittsmappe</p>
        <p className="text-sm text-muted mb-5">
          Bitte erst nach der Freigabe durch die Trainerin bzw. den Trainer herunterladen und
          ausfüllen.
        </p>
        <Button href={CLUB_EINTRITTSMAPPE_URL} external size="lg">
          Eintrittsmappe herunterladen →
        </Button>
      </div>

      <div className="card-light p-6 border-l-4 border-l-club-blue">
        <p className="text-label text-club-blue mb-2">Geschäftsstelle</p>
        <p className="text-sm">
          Fragen zum Antrag? Komm dienstags oder donnerstags zwischen 17:30 und 20:00 Uhr in der{" "}
          {CLUB_OFFICE_LABEL} vorbei. Oder schreib uns.
        </p>
      </div>

      <p>Wir freuen uns, wenn du bald bei uns dabei bist.</p>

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
