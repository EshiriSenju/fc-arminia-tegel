import type { Post } from "@/lib/types";

/** Posts that link to a dedicated page instead of an article */
const POST_PAGE_LINKS: Record<string, string> = {
  trainingszeiten: "/verein/trainingszeiten",
};

export function getPostHref(post: Pick<Post, "slug">): string {
  return POST_PAGE_LINKS[post.slug] ?? `/aktuelles/${post.slug}`;
}

export function getPostRedirectHref(slug: string): string | undefined {
  return POST_PAGE_LINKS[slug];
}
