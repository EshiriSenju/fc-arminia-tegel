/** Longest side in pixels: about 480 dpi for the crest, more for the small icons. */
const RASTER_SIZE = { crest: 400, icon: 256 } as const;

const rasterCache = new Map<string, Promise<string>>();

/** Loads an image and returns it as PNG in print size (browser only). Keeps the aspect ratio. */
async function rasterize(src: string, size: number): Promise<string> {
  const res = await fetch(src);
  if (!res.ok) throw new Error(`Image could not be loaded: ${src}`);
  const url = URL.createObjectURL(await res.blob());
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = url;
    });
    const ratio = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(ratio >= 1 ? size : size * ratio);
    canvas.height = Math.round(ratio >= 1 ? size / ratio : size);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas not available");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/png");
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Uploaded images arrive as data URLs and are used unchanged. */
export async function resolveImageSrcForPdf(src: string): Promise<string> {
  if (src.startsWith("data:") || typeof window === "undefined") return src;
  let image = rasterCache.get(src);
  if (!image) {
    image = rasterize(src, src.includes(".svg") ? RASTER_SIZE.icon : RASTER_SIZE.crest);
    image.catch(() => rasterCache.delete(src));
    rasterCache.set(src, image);
  }
  return image;
}
