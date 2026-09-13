const svgCache = new Map<string, string>();

/** Rasterize SVG to PNG data URL for jsPDF (browser only). */
export async function svgToPngDataUrl(src: string, width = 128, height = 128): Promise<string> {
  if (!src.endsWith(".svg") && !src.includes("image/svg")) return src;
  const cached = svgCache.get(src);
  if (cached) return cached;

  const res = await fetch(src);
  const svgText = await res.text();
  const blob = new Blob([svgText], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = reject;
    el.src = url;
  });

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not available");
  ctx.drawImage(img, 0, 0, width, height);
  URL.revokeObjectURL(url);

  const dataUrl = canvas.toDataURL("image/png");
  svgCache.set(src, dataUrl);
  return dataUrl;
}

export async function resolveImageSrcForPdf(src: string): Promise<string> {
  if (src.endsWith(".svg") || src.includes(".svg")) {
    return svgToPngDataUrl(src);
  }
  return src;
}
