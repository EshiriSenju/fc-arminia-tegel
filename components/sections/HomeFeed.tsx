import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { NewsCard } from "@/components/ui/NewsCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { CrestWatermark } from "@/components/graphics/CrestWatermark";
import type { Post } from "@/lib/types";

export function HomeFeed({ posts }: { posts: Post[] }) {
  const featured = posts[0];
  const rest = posts.slice(1, 4);

  return (
    <section className="relative section-padding section-muted overflow-hidden">
      <CrestWatermark
        tone="light"
        className="right-[-12%] top-1/2 h-[min(80vw,560px)] w-[min(80vw,560px)] -translate-y-1/2"
      />

      <Container className="relative">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-label text-club-blue">Aktuelle Beiträge</p>
            <h2 className="text-display-md font-display font-bold uppercase text-navy">
              Aus dem Verein
            </h2>
            <div className="heading-accent" aria-hidden="true" />
          </div>
          <Link
            href="/aktuelles"
            className="text-label text-club-blue hover:text-navy transition-colors shrink-0"
          >
            Alle Beiträge →
          </Link>
        </div>

        {featured ? (
          <div className="grid gap-5">
            <NewsCard post={featured} theme="light" featured />
            {rest.length > 0 && (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((post) => (
                  <NewsCard key={post._id} post={post} theme="light" />
                ))}
              </div>
            )}
          </div>
        ) : (
          <EmptyState title="Noch keine Beiträge" description="Inhalte werden in Kürze ergänzt." />
        )}
      </Container>
    </section>
  );
}
