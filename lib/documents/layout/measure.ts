import { mmToPt, PT_MM } from "@/lib/documents/theme/a4";
import { FONT_WIDTH_RUNS } from "@/lib/documents/theme/fontMetrics";
import { fonts } from "@/lib/documents/theme/tokens";

export type FontStyle = "normal" | "bold" | "italic";

/** Part of a line that can be drawn with one font. */
export type FontRun = { text: string; family: string; style: FontStyle };

const FACE_NAMES: Record<FontStyle, string> = { normal: "Regular", bold: "Bold", italic: "Italic" };
const UNKNOWN_CHAR_WIDTH = 600;

const widthTables = new Map<string, Map<number, number>>();

function widthTable(family: string, style: FontStyle): Map<number, number> {
  const key = FONT_WIDTH_RUNS[`${family}-${FACE_NAMES[style]}`]
    ? `${family}-${FACE_NAMES[style]}`
    : `${family}-Regular`;
  let table = widthTables.get(key);
  if (!table) {
    table = new Map();
    for (const [first, ...widths] of FONT_WIDTH_RUNS[key] ?? []) {
      widths.forEach((width, i) => table!.set(first! + i, width));
    }
    widthTables.set(key, table);
  }
  return table;
}

function fallbackChain(family: string, style: FontStyle): Array<{ family: string; style: FontStyle }> {
  const own = { family, style: family === fonts.signature ? ("normal" as const) : style };
  const chain = [own];
  if (family !== fonts.text) chain.push({ family: fonts.text, style });
  chain.push({ family: fonts.symbols, style: "normal" });
  return chain;
}

/** Splits text wherever a character needs a fallback font (e.g. the football symbol). */
export function splitFontRuns(text: string, family: string = fonts.text, style: FontStyle = "normal"): FontRun[] {
  const chain = fallbackChain(family, style);
  const runs: FontRun[] = [];
  for (const char of text) {
    const code = char.codePointAt(0)!;
    const font =
      chain.find((f) => widthTable(f.family, f.style).has(code)) ??
      chain.find((f) => f.family === fonts.text) ??
      chain[0]!;
    const last = runs[runs.length - 1];
    if (last && last.family === font.family && last.style === font.style) {
      last.text += char;
    } else {
      runs.push({ text: char, ...font });
    }
  }
  return runs;
}

export function textWidthMm(
  text: string,
  fontSizePt: number,
  family: string = fonts.text,
  style: FontStyle = "normal"
): number {
  let units = 0;
  for (const run of splitFontRuns(text, family, style)) {
    const table = widthTable(run.family, run.style);
    for (const char of run.text) {
      units += table.get(char.codePointAt(0)!) ?? UNKNOWN_CHAR_WIDTH;
    }
  }
  return (units / 1000) * fontSizePt * PT_MM;
}

/** Breaks one over-long word, preferably after a separator (e-mail addresses, double names). */
function breakWord(word: string, fits: (part: string) => boolean): string[] {
  const parts: string[] = [];
  let rest = word;
  while (rest && !fits(rest)) {
    const chars = Array.from(rest);
    let end = 1;
    while (end < chars.length && fits(chars.slice(0, end + 1).join(""))) end++;
    let cut = end;
    for (let i = end; i > end * 0.4; i--) {
      if (/[-@./_,]/.test(chars[i - 1]!)) {
        cut = i;
        break;
      }
    }
    parts.push(chars.slice(0, cut).join(""));
    rest = chars.slice(cut).join("");
  }
  if (rest) parts.push(rest);
  return parts;
}

export function wrapText(
  text: string,
  widthMm: number,
  fontSizePt: number,
  family: string = fonts.text,
  style: FontStyle = "normal"
): string[] {
  const fits = (part: string) => textWidthMm(part, fontSizePt, family, style) <= widthMm + 0.01;
  const lines: string[] = [];

  for (const paragraph of text.normalize("NFC").split(/\r?\n/)) {
    let line = "";
    for (const token of paragraph.split(/(\s+)/)) {
      if (!token) continue;
      if (fits((line + token).trimEnd())) {
        line += token;
        continue;
      }
      if (line.trim()) lines.push(line.trimEnd());
      line = "";
      if (!token.trim()) continue;
      const parts = breakWord(token, fits);
      lines.push(...parts.slice(0, -1));
      line = parts[parts.length - 1] ?? "";
    }
    lines.push(line.trimEnd());
  }
  return lines;
}

/** Largest font size up to `maxSizePt` at which the text fits into the width. */
export function fitFontSize(text: string, widthMm: number, maxSizePt: number, family: string): number {
  const width = textWidthMm(text, maxSizePt, family);
  return width <= widthMm ? maxSizePt : (maxSizePt * widthMm) / width;
}

export function fontSizePt(style: string): number {
  switch (style) {
    case "titleLg":
      return 24;
    case "titleMd":
      return 19;
    case "titleSm":
      return 17;
    case "sectionBar":
    case "beitragHeading":
      return 13;
    case "subtitle":
      return 9.5;
    case "bodyBold":
    case "bodyItalic":
    case "body":
    default:
      return 10.5;
  }
}

export function fontFamily(style: string): { family: string; style: FontStyle } {
  switch (style) {
    case "titleLg":
    case "titleMd":
    case "titleSm":
      return { family: fonts.display, style: "bold" };
    case "sectionBar":
    case "beitragHeading":
      return { family: fonts.display, style: "normal" };
    case "bodyBold":
      return { family: fonts.text, style: "bold" };
    case "bodyItalic":
      return { family: fonts.text, style: "italic" };
    default:
      return { family: fonts.text, style: "normal" };
  }
}

export function lineHeightMmForStyle(style: string): number {
  const { family } = fontFamily(style);
  return lineHeightFromFontSize(fontSizePt(style), family === fonts.display ? 1.14 : 1.36);
}

/** Convert layout fontSize pt to mm line height. */
export function lineHeightFromFontSize(sizePt: number, ratio = 1.36): number {
  return sizePt * ratio * PT_MM;
}

export { mmToPt };
