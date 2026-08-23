import Image from "next/image";
import { cn } from "@/lib/utils";
import { assets } from "@/lib/assets";

export function CrestWatermark({
  className,
  tone = "dark",
}: {
  className?: string;
  tone?: "light" | "dark";
}) {
  return (
    <div
      className={cn("pointer-events-none absolute select-none overflow-hidden", className)}
      aria-hidden="true"
    >
      <Image
        src={assets.crestWatermark}
        alt=""
        fill
        className={cn(
          "object-contain",
          tone === "light" ? "opacity-[0.06]" : "opacity-[0.12]"
        )}
        sizes="640px"
        unoptimized
      />
    </div>
  );
}
