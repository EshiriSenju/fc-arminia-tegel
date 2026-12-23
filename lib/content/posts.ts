import { fallbackPosts } from "@/lib/data/fallback";
import { getPostArticle, postArticles } from "@/lib/data/postArticles";
import { getPostHref, getPostRedirectHref } from "@/lib/data/postLinks";
import { fetchSanity } from "@/lib/content/providers/sanity";
import type { Post, PostArticleBody } from "@/lib/types";
import { getSyncedAdmidioPosts } from "@/lib/admidio/announcements";

export { getPostHref, getPostRedirectHref };

function sortPostsByDate(posts: Post[]) {
  return [...posts].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

function mergePosts(base: Post[], extra: Post[]): Post[] {
  const bySlug = new Map<string, Post>();
  for (const post of [...base, ...extra]) {
    bySlug.set(post.slug, post);
  }
  return sortPostsByDate([...bySlug.values()]);
}

async function getLocalPosts(category?: string, limit?: number): Promise<Post[]> {
  const synced = await getSyncedAdmidioPosts();
  const filteredBase = category
    ? fallbackPosts.filter((p) => p.category === category)
    : fallbackPosts;
  const filteredSynced = category
    ? synced.filter((p) => p.category === category)
    : synced;
  const sorted = mergePosts(filteredBase, filteredSynced);
  return limit ? sorted.slice(0, limit) : sorted;
}

export async function getPosts(limit?: number, category?: string): Promise<Post[]> {
  let query = `*[_type == "post" && status == "published"`;
  const params: Record<string, unknown> = {};

  if (category) {
    query += ` && category == $category`;
    params.category = category;
  }

  query += `] | order(publishedAt desc)`;

  if (limit) {
    query += `[0...${limit}]`;
  }

  query += `{ ..., "slug": slug.current, author-> }`;

  const data = await fetchSanity<Post[]>(query, params);
  if (!data) return getLocalPosts(category, limit);
  const synced = await getSyncedAdmidioPosts();
  const filteredSynced = category ? synced.filter((p) => p.category === category) : synced;
  const merged = mergePosts(data, filteredSynced);
  return limit ? merged.slice(0, limit) : merged;
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const data = await fetchSanity<Post>(
    `*[_type == "post" && slug.current == $slug && status == "published"][0]{
      ...,
      "slug": slug.current,
      author->
    }`,
    { slug }
  );
  if (data) return data;
  const synced = await getSyncedAdmidioPosts();
  return synced.find((p) => p.slug === slug) || fallbackPosts.find((p) => p.slug === slug) || null;
}

export async function getPostSlugs(): Promise<string[]> {
  const data = await fetchSanity<{ slug: string }[]>(
    `*[_type == "post" && status == "published"]{ "slug": slug.current }`
  );
  const synced = await getSyncedAdmidioPosts();
  if (data) return [...data.map((p) => p.slug), ...synced.map((p) => p.slug)];
  return [...fallbackPosts.map((p) => p.slug), ...synced.map((p) => p.slug)];
}

/** Local article body for posts without CMS rich text */
export function getPostArticleBody(slug: string): PostArticleBody | undefined {
  return getPostArticle(slug);
}

export function hasLocalPostBody(slug: string): boolean {
  return slug in postArticles;
}

export type PostBodySource = "cms" | "local" | "none";

export function resolvePostBodySource(post: Post): PostBodySource {
  if (post.body && post.body.length > 0) return "cms";
  if (post.htmlBody) return "local";
  if (hasLocalPostBody(post.slug)) return "local";
  return "none";
}
