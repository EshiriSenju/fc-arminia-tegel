import { buildMetadata, buildOrganizationJsonLd } from "@/lib/seo";
import { getSiteSettings, getPosts, getTeams } from "@/lib/sanity/queries";
import { HeroSection } from "@/components/sections/HeroSection";
import { IdentityStrip } from "@/components/sections/IdentityStrip";
import { WelcomeSection } from "@/components/sections/WelcomeSection";
import { HomeFeed } from "@/components/sections/HomeFeed";
import { ClubServicesSection } from "@/components/sections/ClubServicesSection";
import { TeamsSection } from "@/components/sections/TeamsSection";
import { AboutClubSection } from "@/components/sections/AboutClubSection";
import { FindUsSection } from "@/components/sections/FindUsSection";
import { JoinCTASection } from "@/components/sections/JoinCTASection";

export const revalidate = 60;

export async function generateMetadata() {
  const settings = await getSiteSettings();
  return buildMetadata({
    title: settings.seoTitle,
    description: settings.seoDescription,
    path: "/",
  });
}

export default async function HomePage() {
  const [settings, posts, teams] = await Promise.all([
    getSiteSettings(),
    getPosts(5),
    getTeams(),
  ]);

  const jsonLd = buildOrganizationJsonLd(settings);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HeroSection settings={settings} />
      <IdentityStrip />
      <WelcomeSection />
      <HomeFeed posts={posts} />
      <ClubServicesSection />
      <TeamsSection teams={teams} />
      <AboutClubSection />
      <FindUsSection settings={settings} />
      <JoinCTASection />
    </>
  );
}
