import { redirect } from "next/navigation";
import { getSiteSettings } from "@/lib/sanity/queries";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SponsorsSection } from "@/components/sections/SponsorsSection";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings();

  if (settings.maintenanceMode || process.env.MAINTENANCE_MODE === "true") {
    redirect("/maintenance");
  }

  return (
    <>
      <Header />
      <main className="flex-1 pt-16">{children}</main>
      <SponsorsSection />
      <Footer settings={settings} />
    </>
  );
}
