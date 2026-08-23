import { PortableText, type PortableTextComponents } from "@portabletext/react";
import Image from "next/image";
import { getImageUrl } from "@/lib/sanity/client";
import { cn } from "@/lib/utils";

function getComponents(theme: "light" | "dark"): PortableTextComponents {
  const isLight = theme === "light";
  return {
    block: {
      h2: ({ children }) => (
        <h2
          className={cn(
            "font-display text-2xl font-bold uppercase mt-8 mb-4",
            isLight ? "text-navy" : "text-white"
          )}
        >
          {children}
        </h2>
      ),
      h3: ({ children }) => (
        <h3
          className={cn(
            "font-display text-xl font-bold uppercase mt-6 mb-3",
            isLight ? "text-navy" : "text-white"
          )}
        >
          {children}
        </h3>
      ),
      normal: ({ children }) => (
        <p className={cn("leading-relaxed mb-4", isLight ? "text-muted" : "text-light-blue/80")}>
          {children}
        </p>
      ),
    },
    marks: {
      link: ({ children, value }) => (
        <a
          href={value?.href}
          className="text-club-blue underline hover:text-navy transition-colors"
          target={value?.href?.startsWith("http") ? "_blank" : undefined}
          rel={value?.href?.startsWith("http") ? "noopener noreferrer" : undefined}
        >
          {children}
        </a>
      ),
      strong: ({ children }) => (
        <strong className={cn("font-semibold", isLight ? "text-navy" : "text-white")}>
          {children}
        </strong>
      ),
    },
    types: {
      image: ({ value }) => {
        const url = getImageUrl(value, 1200);
        if (!url) return null;
        return (
          <figure className="my-8">
            <div className="relative aspect-video overflow-hidden border border-black/10">
              <Image
                src={url}
                alt={value.alt || ""}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 800px"
              />
            </div>
            {value.alt && (
              <figcaption className="mt-2 text-sm text-muted text-center">{value.alt}</figcaption>
            )}
          </figure>
        );
      },
    },
  };
}

export function RichText({
  value,
  theme = "dark",
}: {
  value: unknown[];
  theme?: "light" | "dark";
}) {
  if (!value || value.length === 0) return null;
  return (
    <div className="max-w-none">
      <PortableText value={value} components={getComponents(theme)} />
    </div>
  );
}
