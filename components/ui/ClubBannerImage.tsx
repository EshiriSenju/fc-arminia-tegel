import Image from "next/image";
import { getClubAssetDimensions, isClubAsset } from "@/lib/assets";
import { cn } from "@/lib/utils";

const DEFAULT_BANNER = { width: 1940, height: 811 };

/** Full-width club banner at native aspect ratio — no crop, no letterboxing */
export function ClubBannerImage({
  src,
  alt,
  className,
  priority,
  sizes = "100vw",
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  const dims = getClubAssetDimensions(src) ?? DEFAULT_BANNER;

  return (
    <Image
      src={src}
      alt={alt}
      width={dims.width}
      height={dims.height}
      className={cn("block h-auto w-full", className)}
      sizes={sizes}
      priority={priority}
      unoptimized={isClubAsset(src)}
    />
  );
}
