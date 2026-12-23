import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * Our own type classes must be known here. Otherwise tailwind-merge reads
 * `text-label` as a text colour and drops it next to e.g. `text-white`.
 */
const twMerge = extendTailwindMerge<"club-type">({
  extend: {
    classGroups: {
      "club-type": [
        "text-label",
        "text-label-sm",
        "text-display-xl",
        "text-display-lg",
        "text-display-md",
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date, options?: Intl.DateTimeFormatOptions) {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("de-DE", {
    day: "numeric",
    month: "long",
    year: "numeric",
    ...options,
  });
}
