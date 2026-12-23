import { notFound, redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import {
  getPostBySlug,
  getPostSlugs,
  getPostRedirectHref,
  resolvePostBodySource,
} from "@/lib/content";
import { getImageUrl } from "@/lib/sanity/client";
import { assets, isClubAsset, isWideClubBanner } from "@/lib/assets";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { ClubBannerImage } from "@/components/ui/ClubBannerImage";
import { RichText } from "@/components/ui/RichText";
import { FallbackPostBody } from "@/components/aktuelles/FallbackPostBody";
import { formatDate } from "@/lib/utils";

export const revalidate = 60;

export async function generateStaticParams() {
  const slugs = await getPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return {};
  const imageUrl = getImageUrl(post.featuredImage, 1200);
  return buildMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/aktuelles/${slug}`,
    image: imageUrl || assets.newsTemplate,
  });
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const redirectHref = getPostRedirectHref(slug);
  if (redirectHref) redirect(redirectHref);

  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const bodySource = resolvePostBodySource(post);

  const imageUrl =
    getImageUrl(post.featuredImage, 1200) ||
    (typeof post.featuredImage === "string" ? post.featuredImage : assets.newsTemplate);

  return (
    <article className="section-padding section-light min-h-screen">
      <Container className="max-w-4xl">
        <Link
          href="/aktuelles"
          className="text-label text-club-blue hover:text-light-blue transition-colors mb-8 inline-block"
        >
          ← Zurück zu Aktuelles
        </Link>

        <div className="mb-6 flex flex-wrap items-center gap-3">
          <Badge category={post.category} tone="light">
            {post.category}
          </Badge>
          <time className="text-sm text-muted" dateTime={post.publishedAt}>
            {formatDate(post.publishedAt)}
          </time>
          {post.author?.name && (
            <span className="text-sm text-muted">· {post.author.name}</span>
          )}
        </div>

        <h1 className="text-display-md font-display font-extrabold uppercase text-navy mb-8">
          {post.title}
        </h1>

        {isWideClubBanner(imageUrl) ? (
          <div className="mb-10 overflow-hidden border border-line bg-navy">
            <ClubBannerImage
              src={imageUrl}
              alt={post.title}
              priority
              sizes="(max-width: 896px) 100vw, 896px"
            />
          </div>
        ) : (
          <div className="relative mb-10 aspect-[16/9] overflow-hidden">
            <Image
              src={imageUrl}
              alt={post.title}
              fill
              className="object-cover"
              priority
              sizes="(max-width: 896px) 100vw, 896px"
              unoptimized={isClubAsset(imageUrl)}
            />
          </div>
        )}

        <p className="text-xl text-muted leading-relaxed mb-8 font-medium">
          {post.excerpt}
        </p>

        {bodySource === "cms" ? (
          <RichText value={post.body!} theme="light" />
        ) : post.htmlBody ? (
          <div
            className="prose max-w-none text-navy"
            dangerouslySetInnerHTML={{ __html: post.htmlBody }}
          />
        ) : bodySource === "local" ? (
          <FallbackPostBody slug={slug} />
        ) : (
          <p className="text-muted italic">
            Der vollständige Artikel wird in Kürze ergänzt.
          </p>
        )}
      </Container>
    </article>
  );
}
