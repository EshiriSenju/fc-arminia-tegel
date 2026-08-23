import { sanityClient, isSanityConfigured } from "./client";
import {
  fallbackSiteSettings,
  fallbackPosts,
  fallbackTeams,
} from "@/lib/data/fallback";
import { sortTeamsByAge } from "@/lib/data/teams";
import type { LegalPage, Post, SiteSettings, Team, ClubDocument } from "@/lib/types";

function sortPostsByDate(posts: Post[]) {
  return [...posts].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

function getFallbackPosts(category?: string, limit?: number) {
  const filtered = category
    ? fallbackPosts.filter((p) => p.category === category)
    : fallbackPosts;
  const sorted = sortPostsByDate(filtered);
  return limit ? sorted.slice(0, limit) : sorted;
}

async function fetchSanity<T>(query: string, params: Record<string, unknown> = {}): Promise<T | null> {
  if (!isSanityConfigured || !sanityClient) return null;
  try {
    return await sanityClient.fetch<T>(query, params);
  } catch {
    return null;
  }
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const data = await fetchSanity<SiteSettings>(`*[_type == "siteSettings"][0]`);
  return data ? { ...fallbackSiteSettings, ...data } : fallbackSiteSettings;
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
  return data || getFallbackPosts(category, limit);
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
  return fallbackPosts.find((p) => p.slug === slug) || null;
}

export async function getPostSlugs(): Promise<string[]> {
  const data = await fetchSanity<{ slug: string }[]>(
    `*[_type == "post" && status == "published"]{ "slug": slug.current }`
  );
  if (data) return data.map((p) => p.slug);
  return fallbackPosts.map((p) => p.slug);
}

export async function getTeams(): Promise<Team[]> {
  const data = await fetchSanity<Team[]>(
    `*[_type == "team"] | order(sortOrder asc, name asc){ ..., "slug": slug.current, coaches[]-> }`
  );
  return sortTeamsByAge(data || fallbackTeams);
}

export async function getTeamBySlug(slug: string): Promise<Team | null> {
  const data = await fetchSanity<Team>(
    `*[_type == "team" && slug.current == $slug][0]{ ..., "slug": slug.current, coaches[]-> }`,
    { slug }
  );
  if (data) return data;
  return fallbackTeams.find((t) => t.slug === slug) || null;
}

export async function getTeamSlugs(): Promise<string[]> {
  const data = await fetchSanity<{ slug: string }[]>(`*[_type == "team"]{ "slug": slug.current }`);
  if (data) return data.map((t) => t.slug);
  return fallbackTeams.map((t) => t.slug);
}

export async function getDocuments(): Promise<ClubDocument[]> {
  const data = await fetchSanity<ClubDocument[]>(
    `*[_type == "document"] | order(title asc){ ..., "fileUrl": file.asset->url }`
  );
  return data || [];
}

export async function getLegalPage(slug: string): Promise<LegalPage | null> {
  const data = await fetchSanity<LegalPage>(
    `*[_type == "legalPage" && slug.current == $slug][0]{ ..., "slug": slug.current }`,
    { slug }
  );
  return data;
}
