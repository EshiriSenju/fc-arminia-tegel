import { ClubBannerImage } from "@/components/ui/ClubBannerImage";
import { assets } from "@/lib/assets";
import { cn } from "@/lib/utils";

export function NewsBanner({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <div className={cn("w-full overflow-hidden bg-navy", className)}>
      <ClubBannerImage
        src={assets.newsTemplate}
        alt="Aktuelles – F.C. Arminia Tegel 1977 e.V."
        priority={!compact}
      />
    </div>
  );
}
