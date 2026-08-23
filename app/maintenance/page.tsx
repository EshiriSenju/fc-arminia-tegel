import { MaintenanceScreen } from "@/components/maintenance/MaintenanceScreen";
import { fallbackSiteSettings } from "@/lib/data/fallback";

export const metadata = {
  title: "Wartungsmodus | F.C. Arminia Tegel 1977 e.V.",
  description:
    "Unsere Website wird gerade überarbeitet. Der Vereinsbetrieb läuft weiter — kontaktiert uns jederzeit.",
  robots: { index: false, follow: false },
};

const DEFAULT_MESSAGE =
  "Wir überarbeiten gerade unseren Internetauftritt und machen ihn fit für die neue Saison. Gleich seid ihr wieder spielbereit — mit allen Infos zu Mannschaften, Terminen und News aus Tegel.";

export default function MaintenancePage() {
  const settings = fallbackSiteSettings;
  const message = process.env.MAINTENANCE_MESSAGE?.trim() || DEFAULT_MESSAGE;

  return (
    <MaintenanceScreen
      content={{
        clubName: settings.clubName,
        slogan: settings.slogan,
        identityLine: settings.identityLine,
        message,
        contactName: settings.contactName,
        phone: settings.phone,
        email: settings.email,
        address: settings.address,
        postalCode: settings.postalCode,
        city: settings.city,
        officeLabel: settings.officeLabel || "Geschäftsstelle / Vereinsheim",
        openingHours: settings.openingHours || "",
        instagram: settings.instagram,
        facebook: settings.facebook,
      }}
    />
  );
}
