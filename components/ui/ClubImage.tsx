import Image, { type ImageProps } from "next/image";
import { isClubAsset } from "@/lib/assets";

type Props = Omit<ImageProps, "src"> & { src: string };

/** Local club files skip the optimizer so PNG alpha and mislabeled JPEGs render correctly. */
export function ClubImage({ src, alt, ...props }: Props) {
  return <Image src={src} alt={alt} {...props} unoptimized={isClubAsset(src)} />;
}
