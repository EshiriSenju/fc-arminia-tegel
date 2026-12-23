import { buildMetadata } from "@/lib/seo";
import { getPosts } from "@/lib/content";
import { Container } from "@/components/ui/Container";
import { NewsCard } from "@/components/ui/NewsCard";
import { NewsBanner } from "@/components/sections/NewsBanner";
import { EmptyState } from "@/components/ui/EmptyState";
import { postCategories } from "@/lib/constants";
import Link from "next/link";
import { cn } from "@/lib/utils";

export const revalidate = 60;

export async function generateMetadata() {
  return buildMetadata({
    title: "Aktuelles",
    description: "Berichte und Einblicke aus dem Vereinsleben von F.C. Arminia Tegel 1977 e.V.",
    path: "/aktuelles",
  });
}

export default async function AktuellesPage({
  searchParams,
}: {
  searchParams: Promise<{ kategorie?: string; seite?: string }>;
}) {
  const params = await searchParams;
  const category = params.kategorie;
  const page = parseInt(params.seite || "1", 10);
  const perPage = 9;

  const allPosts = await getPosts(undefined, category);
  const totalPages = Math.ceil(allPosts.length / perPage);
  const posts = allPosts.slice((page - 1) * perPage, page * perPage);
  const featured = !category && page === 1 ? posts[0] : undefined;
  const gridPosts = featured ? posts.slice(1) : posts;

  return (
    <div className="min-h-screen section-muted">
      <NewsBanner />
      <div className="section-padding">
        <Container>
          <div className="mb-8">
            <p className="text-label text-club-blue">Medien</p>
            <h1 className="text-display-md font-display font-bold uppercase text-navy">Aktuelles</h1>
            <p className="mt-2 text-muted max-w-2xl">
              Berichte und Einblicke aus dem Vereinsleben von Arminia Tegel.
            </p>
          </div>

          <div className="mb-8 flex flex-wrap gap-2">
            <Link
              href="/aktuelles"
              className={cn(
                "inline-flex min-h-10 items-center rounded-sm px-4 py-2 text-label-sm border transition-colors",
                !category
                  ? "bg-club-blue border-club-blue text-white"
                  : "border-line text-muted bg-white hover:border-club-blue hover:text-club-blue"
              )}
            >
              Alle
            </Link>
            {postCategories.map((cat) => (
              <Link
                key={cat}
                href={`/aktuelles?kategorie=${encodeURIComponent(cat)}`}
                className={cn(
                  "inline-flex min-h-10 items-center rounded-sm px-4 py-2 text-label-sm border transition-colors",
                  category === cat
                    ? "bg-club-blue border-club-blue text-white"
                    : "border-line text-muted bg-white hover:border-club-blue hover:text-club-blue"
                )}
              >
                {cat}
              </Link>
            ))}
          </div>

          {posts.length > 0 ? (
            <>
              {featured && (
                <div className="mb-6">
                  <NewsCard post={featured} theme="light" featured />
                </div>
              )}
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {gridPosts.map((post) => (
                  <NewsCard key={post._id} post={post} theme="light" />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-10 flex justify-center gap-2">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <Link
                      key={p}
                      href={`/aktuelles?${category ? `kategorie=${encodeURIComponent(category)}&` : ""}seite=${p}`}
                      className={cn(
                        "inline-flex min-h-10 min-w-10 items-center justify-center rounded-sm px-3 text-sm border",
                        p === page
                          ? "bg-club-blue border-club-blue text-white"
                          : "border-line text-muted bg-white"
                      )}
                    >
                      {p}
                    </Link>
                  ))}
                </div>
              )}
            </>
          ) : (
            <EmptyState title="Keine Beiträge gefunden" description="Inhalte werden in Kürze ergänzt." />
          )}
        </Container>
      </div>
    </div>
  );
}
