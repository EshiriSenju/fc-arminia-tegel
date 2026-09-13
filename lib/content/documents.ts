import { fetchSanity } from "@/lib/content/providers/sanity";
import type { ClubDocument } from "@/lib/types";

export async function getDocuments(): Promise<ClubDocument[]> {
  const data = await fetchSanity<ClubDocument[]>(
    `*[_type == "document"] | order(title asc){ ..., "fileUrl": file.asset->url }`
  );
  return data || [];
}
