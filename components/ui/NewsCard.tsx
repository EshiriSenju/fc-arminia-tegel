import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/ui/Badge";
import { ClubBannerImage } from "@/components/ui/ClubBannerImage";
import { formatDate, cn } from "@/lib/utils";
import { getImageUrl } from "@/lib/sanity/client";
import { assets, isClubAsset, isWideClubBanner } from "@/lib/assets";
import { getPostHref } from "@/lib/content";
import type { Post } from "@/lib/types";

function CardImage({
  imageUrl,
  alt,
  featured,
}: {
  imageUrl: string;
  alt: string;
  featured: boolean;
}) {
  if (isWideClubBanner(imageUrl)) {
    return (
      <ClubBannerImage
        src={imageUrl}
        alt={alt}
        sizes={featured ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 768px) 100vw, 33vw"}
        className="transition-transform duration-500 group-hover:scale-[1.01]"
      />
    );
  }

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden",
        featured ? "aspect-[16/10] md:aspect-auto md:min-h-[280px]" : "aspect-[16/10]"
      )}
    >
      <Image
        src={imageUrl}
        alt={alt}
        fill
        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        sizes={featured ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 768px) 100vw, 33vw"}
        unoptimized={isClubAsset(imageUrl)}
      />
    </div>
  );
}

export function NewsCard({
  post,
  theme = "light",
  featured = false,
}: {
  post: Post;
  theme?: "light" | "dark";
  featured?: boolean;
}) {
  const imageUrl =
    getImageUrl(post.featuredImage, featured ? 1200 : 600) ||
    (typeof post.featuredImage === "string" ? post.featuredImage : assets.newsTemplate);

  const isLight = theme === "light";
  const href = getPostHref(post);

  return (
    <Link
      href={href}
      className={cn(
        "group flex overflow-hidden rounded-sm border transition-[border-color,box-shadow] duration-200 hover:shadow-[0_10px_28px_-16px_rgba(8,24,47,0.45)]",
        featured ? "flex-col md:flex-row md:items-stretch" : "flex-col",
        isLight
          ? "border-line bg-white hover:border-club-blue/60"
          : "border-white/15 bg-surface hover:border-light-blue/60"
      )}
    >
      <div
        className={cn(
          "shrink-0 overflow-hidden bg-navy",
          featured ? "w-full md:w-[52%]" : "w-full"
        )}
      >
        <CardImage imageUrl={imageUrl} alt={post.title} featured={featured} />
      </div>

      <div className={cn("flex flex-1 flex-col p-4 md:p-5", featured && "md:p-7 md:justify-center")}>
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <Badge category={post.category} tone={isLight ? "light" : "dark"}>
            {post.category}
          </Badge>
          <time className={cn("text-sm", isLight ? "text-muted" : "text-white/70")} dateTime={post.publishedAt}>
            {formatDate(post.publishedAt)}
          </time>
        </div>
        <h3
          className={cn(
            "font-display font-bold uppercase leading-snug transition-colors",
            featured ? "text-2xl md:text-3xl" : "text-xl",
            isLight ? "text-navy group-hover:text-club-blue" : "text-white group-hover:text-sky"
          )}
        >
          {post.title}
        </h3>
        <p
          className={cn(
            "mt-2 text-[0.9375rem] leading-relaxed",
            featured ? "line-clamp-3" : "line-clamp-2",
            isLight ? "text-muted" : "text-white/75"
          )}
        >
          {post.excerpt}
        </p>
      </div>
    </Link>
  );
}
