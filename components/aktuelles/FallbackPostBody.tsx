import { getPostArticle } from "@/lib/data/postArticles";

export function FallbackPostBody({ slug }: { slug: string }) {
  const article = getPostArticle(slug);
  if (!article) return null;

  return (
    <div className="space-y-4">
      {article.paragraphs.map((paragraph, index) => {
        const quoteAfter =
          article.quotes && index === 0 && article.quotes[0] ? article.quotes[0] : null;

        return (
          <div key={index}>
            <p className="text-muted leading-relaxed">{paragraph}</p>
            {quoteAfter && (
              <blockquote className="my-6 border-l-4 border-club-blue bg-club-tint/50 px-5 py-4 font-display text-lg font-bold uppercase text-navy leading-snug">
                {quoteAfter}
              </blockquote>
            )}
          </div>
        );
      })}
    </div>
  );
}
