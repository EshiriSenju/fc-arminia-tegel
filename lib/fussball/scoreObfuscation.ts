import { parse as parseFont, type Font } from "opentype.js";

const FUSSBALL_ORIGIN = "https://www.fussball.de";
const FONT_CACHE = new Map<string, Font>();

const DIGIT_BY_GLYPH_NAME: Record<string, string> = {
  zero: "0",
  one: "1",
  two: "2",
  three: "3",
  four: "4",
  five: "5",
  six: "6",
  seven: "7",
  eight: "8",
  nine: "9",
};

export function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#x([0-9A-Fa-f]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, num) => String.fromCodePoint(parseInt(num, 10)))
    .trim();
}

async function loadObfuscationFont(fontId: string): Promise<Font | null> {
  if (FONT_CACHE.has(fontId)) return FONT_CACHE.get(fontId)!;

  try {
    const res = await fetch(
      `${FUSSBALL_ORIGIN}/export.fontface/-/format/ttf/id/${fontId}/type/font`,
      {
        headers: { "User-Agent": "FC-Arminia-Tegel-Website/1.0" },
        next: { revalidate: 24 * 60 * 60 },
      }
    );
    if (!res.ok) return null;

    const buffer = Buffer.from(await res.arrayBuffer());
    const font = parseFont(buffer.buffer);
    FONT_CACHE.set(fontId, font);
    return font;
  } catch {
    return null;
  }
}

export function decodeObfuscatedScoreText(text: string, font: Font): string {
  let result = "";
  for (const char of text) {
    const glyph = font.charToGlyph(char);
    const digit = DIGIT_BY_GLYPH_NAME[glyph.name];
    if (digit !== undefined) result += digit;
  }
  return result;
}

export async function decodeObfuscatedScore(
  obfuscationKey: string,
  obfuscatedText: string
): Promise<string> {
  const font = await loadObfuscationFont(obfuscationKey);
  if (!font || !obfuscatedText) return "";
  return decodeObfuscatedScoreText(obfuscatedText, font);
}

export function parsePlainScoreFromHtml(html: string): { home: string; away: string } | null {
  const half = html.match(/<span class="half-result">\s*\[(\d+)\s*:\s*(\d+)\]\s*<\/span>/i);
  if (half) return { home: half[1], away: half[2] };

  const plain = html.match(/<span class="end-result">\s*(\d+)\s*:\s*(\d+)\s*<\/span>/i);
  if (plain) return { home: plain[1], away: plain[2] };

  return null;
}

export function extractObfuscatedScoreFromHtml(html: string): {
  obfuscationKey?: string;
  obfuscatedHome?: string;
  obfuscatedAway?: string;
} {
  const block = html.match(/<span class="end-result">([\s\S]*?)<\/span>/i)?.[1];
  if (!block) return {};

  const obfuscationKey = block.match(/data-obfuscation="([^"]+)"/)?.[1];
  const leftRaw = block.match(/class="score-left"[^>]*>([\s\S]*?)<\/span/i)?.[1] ?? "";
  const rightRaw = block.match(/class="score-right"[^>]*>([\s\S]*?)<\/span/i)?.[1] ?? "";

  const stripTags = (value: string) => value.replace(/<[^>]+>/g, "");

  return {
    obfuscationKey,
    obfuscatedHome: decodeHtmlEntities(stripTags(leftRaw)),
    obfuscatedAway: decodeHtmlEntities(stripTags(rightRaw)),
  };
}

export async function parseMatchScoreFromHtml(html: string): Promise<{ home: string; away: string }> {
  const plain = parsePlainScoreFromHtml(html);
  if (plain) return plain;

  const { obfuscationKey, obfuscatedHome, obfuscatedAway } = extractObfuscatedScoreFromHtml(html);
  if (!obfuscationKey || !obfuscatedHome || !obfuscatedAway) {
    return { home: "", away: "" };
  }

  const [home, away] = await Promise.all([
    decodeObfuscatedScore(obfuscationKey, obfuscatedHome),
    decodeObfuscatedScore(obfuscationKey, obfuscatedAway),
  ]);

  return { home, away };
}
