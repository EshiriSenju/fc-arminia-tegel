import { fetchSanity } from "@/lib/content/providers/sanity";
import type { LegalPage } from "@/lib/types";

export async function getLegalPage(slug: string): Promise<LegalPage | null> {
  const data = await fetchSanity<LegalPage>(
    `*[_type == "legalPage" && slug.current == $slug][0]{ ..., "slug": slug.current }`,
    { slug }
  );
  return data;
}
