import Image from "next/image";
import { assets } from "@/lib/assets";
import { cn } from "@/lib/utils";

const sizes = {
  sm: "h-11 w-11 md:h-12 md:w-12",
  md: "h-12 w-12",
  lg: "h-24 w-24",
  xl: "h-40 w-40",
  hero: "h-[min(58vw,440px)] w-[min(58vw,440px)]",
} as const;

export function ClubCrest({
  size = "md",
  className,
  priority = false,
  alt = "F.C. Arminia Tegel 1977 e.V.",
}: {
  size?: keyof typeof sizes;
  className?: string;
  priority?: boolean;
  alt?: string;
}) {
  const decorative = alt === "";

  return (
    <span
      className={cn(
        "relative inline-block shrink-0 overflow-hidden rounded-full bg-navy",
        sizes[size],
        className
      )}
      aria-hidden={decorative || undefined}
    >
      <Image
        src={assets.crest}
        alt={alt}
        fill
        className="object-cover"
        sizes={size === "hero" ? "440px" : size === "xl" ? "160px" : "80px"}
        unoptimized
        priority={priority}
      />
    </span>
  );
}
