import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { CLUB_APPOINTMENT_NOTE, CLUB_OFFICE_HOURS_DETAIL } from "@/lib/club";
import type { SiteSettings } from "@/lib/types";

export function FindUsSection({ settings }: { settings: SiteSettings }) {
  const hours = settings.openingHours?.split("\n") ?? [];

  return (
    <section className="section-padding section-muted border-t border-line">
      <Container>
        <div className="grid gap-10 lg:grid-cols-2 items-start">
          <div>
            <p className="text-label text-club-blue mb-2">Kontakt</p>
            <h2 className="text-display-md font-display font-bold uppercase text-navy">
              So findet ihr uns
            </h2>
            <div className="heading-accent" aria-hidden="true" />
            <p className="mt-5 text-muted">
              Kommt vorbei, schreibt uns oder folgt uns online.
            </p>
            <SocialLinks
              className="mt-6"
              instagram={settings.instagram}
              facebook={settings.facebook}
            />
          </div>

          <div className="card-light p-7 space-y-5">
            <div>
              <h3 className="text-label text-club-blue mb-1">
                {settings.officeLabel || "Geschäftsstelle / Vereinsheim"}
              </h3>
              <p className="text-navy font-semibold">
                {settings.address}
                <br />
                {settings.postalCode} {settings.city}
              </p>
            </div>
            {hours.length > 0 && (
              <div>
                <h3 className="text-label text-club-blue mb-1">Öffnungszeiten</h3>
                {hours.map((line) => (
                  <p key={line} className="text-muted text-sm">
                    {line}
                  </p>
                ))}
                <p className="mt-2 text-sm text-muted leading-relaxed">{CLUB_OFFICE_HOURS_DETAIL}</p>
              </div>
            )}
            <div>
              <h3 className="text-label text-club-blue mb-1">E-Mail</h3>
              <a
                href={`mailto:${settings.email}`}
                className="text-sm text-navy hover:text-club-blue break-all transition-colors"
              >
                {settings.email}
              </a>
            </div>
            <div>
              <h3 className="text-label text-club-blue mb-1">Telefon</h3>
              <a
                href={`tel:${settings.phone.replace(/\s/g, "")}`}
                className="text-sm text-navy hover:text-club-blue transition-colors"
              >
                {settings.phone}
              </a>
            </div>
            <p className="text-sm text-muted leading-relaxed border-t border-line pt-4">
              {CLUB_APPOINTMENT_NOTE}
            </p>
            <Button href="/kontakt" variant="ghost" size="sm">
              Kontaktformular →
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
