import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import type { Post } from "@/lib/types";

const FEED_URL =
  process.env.ADMIDIO_ANNOUNCEMENTS_RSS ||
  (process.env.NODE_ENV === "development"
    ? "http://127.0.0.1:8090/rss/announcements.php?organization=AT"
    : "");

const CACHE_FILE = path.join(process.cwd(), ".local", "admidio-news.json");
const APPROVED_CATEGORY = "Website";

interface CachedFeed {
  syncedAt: string;
  posts: Post[];
}

function decodeXml(value: string): string {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

function stripHtml(value: string): string {
  return decodeXml(value)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function slugify(title: string, guid: string): string {
  const base = title
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
  return `admidio-${base || "meldung"}-${guid.slice(0, 8)}`;
}

function readTag(block: string, tag: string): string {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i"));
  return match ? match[1].trim() : "";
}

export function parseApprovedAnnouncements(xml: string): Post[] {
  if (!xml.includes("<rss") || !xml.includes("<channel>")) {
    throw new Error("Invalid RSS feed");
  }

  const items = xml.match(/<item>[\s\S]*?<\/item>/g) ?? [];
  const posts: Post[] = [];
  const seen = new Set<string>();

  for (const item of items) {
    const category = decodeXml(readTag(item, "category"));
    if (category !== APPROVED_CATEGORY) {
      continue;
    }

    const guid = decodeXml(readTag(item, "guid"));
    const title = stripHtml(readTag(item, "title"));
    if (!guid || !title || seen.has(guid)) {
      continue;
    }
    seen.add(guid);

    const rawDescription = decodeXml(readTag(item, "description"));
    const description = stripHtml(rawDescription);
    const published = readTag(item, "pubDate");
    const publishedAt = published ? new Date(published).toISOString() : new Date().toISOString();

    posts.push({
      _id: `admidio-${guid}`,
      title,
      slug: slugify(title, guid),
      category: "Verein",
      excerpt: description.slice(0, 220) || title,
      htmlBody: rawDescription,
      publishedAt,
      author: { _id: "author-admidio", name: "Admidio", role: "Vereinsverwaltung" },
      status: "published",
    });
  }

  return posts;
}

async function readCache(): Promise<CachedFeed | null> {
  try {
    const raw = await readFile(CACHE_FILE, "utf8");
    return JSON.parse(raw) as CachedFeed;
  } catch {
    return null;
  }
}

async function writeCache(posts: Post[]): Promise<void> {
  try {
    await mkdir(path.dirname(CACHE_FILE), { recursive: true });
    const payload: CachedFeed = { syncedAt: new Date().toISOString(), posts };
    await writeFile(CACHE_FILE, JSON.stringify(payload, null, 2), "utf8");
  } catch {
    // The website can serve Sanity or fallback posts without a local cache file.
  }
}

export async function syncAdmidioAnnouncements(): Promise<{
  ok: boolean;
  posts: Post[];
  error?: string;
}> {
  const cached = await readCache();

  try {
    if (!FEED_URL) {
      return { ok: true, posts: cached?.posts ?? [] };
    }
    const response = await fetch(FEED_URL, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Feed HTTP ${response.status}`);
    }
    const xml = await response.text();
    const posts = parseApprovedAnnouncements(xml);
    await writeCache(posts);
    return { ok: true, posts };
  } catch (error) {
    const maxAgeMs = Number(process.env.ADMIDIO_NEWS_CACHE_MAX_AGE_MS || 15 * 60 * 1000);
    const syncedAt = cached?.syncedAt ? new Date(cached.syncedAt).getTime() : 0;
    const fresh = syncedAt > 0 && Date.now() - syncedAt <= maxAgeMs;
    return {
      ok: false,
      posts: fresh ? cached?.posts ?? [] : [],
      error: error instanceof Error ? error.message : "Feed unavailable",
    };
  }
}

export async function getSyncedAdmidioPosts(): Promise<Post[]> {
  const result = await syncAdmidioAnnouncements();
  return result.posts;
}
