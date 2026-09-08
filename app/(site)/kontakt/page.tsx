import { buildMetadata } from "@/lib/seo";
import { getSiteSettings } from "@/lib/sanity/queries";
import {
  CLUB_APPOINTMENT_NOTE,
  CLUB_OFFICE_HOURS_DETAIL,
} from "@/lib/club";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ContactForm } from "@/components/sections/ContactForm";
import { SocialLinks } from "@/components/ui/SocialLinks";

export async function generateMetadata() {
  return buildMetadata({
    title: "Kontakt",
    description:
      "Kontakt zu F.C. Arminia Tegel 1977 e.V. – Adresse, Öffnungszeiten, Telefon, E-Mail und Kontaktformular.",
    path: "/kontakt",
  });
}

export default async function KontaktPage() {
  const settings = await getSiteSettings();
  const hours = settings.openingHours?.split("\n") ?? [];

  return (
    <div className="section-padding section-light min-h-screen">
      <Container>
        <SectionHeader
          label="Kontakt"
          title="So findet ihr uns"
          description="Ihr habt Fragen oder möchtet uns erreichen? Wir freuen uns auf eure Nachricht."
          theme="light"
        />

        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <div className="card-light p-8 space-y-6">
              <div>
                <h2 className="text-label text-club-blue mb-2">Verein</h2>
                <p className="font-display font-bold uppercase text-navy">{settings.clubName}</p>
              </div>
              <div>
                <h2 className="text-label text-club-blue mb-2">
                  {settings.officeLabel || "Geschäftsstelle / Vereinsheim"}
                </h2>
                <p className="text-muted">
                  {settings.address}
                  <br />
                  {settings.postalCode} {settings.city}
                </p>
              </div>
              {hours.length > 0 && (
                <div>
                  <h2 className="text-label text-club-blue mb-2">Öffnungszeiten</h2>
                  {hours.map((line) => (
                    <p key={line} className="text-muted text-sm">
                      {line}
                    </p>
                  ))}
                  <p className="mt-2 text-sm text-muted leading-relaxed">{CLUB_OFFICE_HOURS_DETAIL}</p>
                </div>
              )}
              <div>
                <h2 className="text-label text-club-blue mb-2">Telefon & E-Mail</h2>
                <p>
                  <a
                    href={`tel:${settings.phone.replace(/\s/g, "")}`}
                    className="text-muted hover:text-navy transition-colors"
                  >
                    {settings.phone}
                  </a>
                </p>
                <p className="mt-1">
                  <a
                    href={`mailto:${settings.email}`}
                    className="text-muted hover:text-navy transition-colors break-all"
                  >
                    {settings.email}
                  </a>
                </p>
              </div>
              <p className="text-sm text-muted leading-relaxed border-t border-line pt-4">
                {CLUB_APPOINTMENT_NOTE}
              </p>
              <SocialLinks
                instagram={settings.instagram}
                facebook={settings.facebook}
              />
            </div>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold uppercase text-navy mb-2">
              Nachricht senden
            </h2>
            <p className="text-sm text-muted mb-6 leading-relaxed">
              Für Terminanfragen und alle Anliegen außerhalb der Öffnungszeiten: Formular ausfüllen,
              Anliegen kurz schildern – der Vorstand meldet sich per E-Mail.
            </p>
            <ContactForm />
          </div>
        </div>
      </Container>
    </div>
  );
}
