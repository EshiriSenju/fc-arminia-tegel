import { boardMembers } from "@/lib/data/board";
import { assets } from "@/lib/assets";
import type { DocumentBlock } from "@/lib/documents/content/types";
import {
  fontFamily,
  fontSizePt,
  lineHeightFromFontSize,
  lineHeightMmForStyle,
  textWidthMm,
  wrapText,
  type FontStyle,
} from "@/lib/documents/layout/measure";
import { signatureBlockHeight } from "@/lib/documents/layout/signatureLayout";
import type { LayoutDocument, LayoutItem, LayoutPage, LayoutSignatureItem } from "@/lib/documents/layout/types";
import { A4, bottomLimit, contentArea, pageChrome, pageMargins } from "@/lib/documents/theme/a4";
import { assetUrl } from "@/lib/documents/theme/fonts";
import {
  checkbox,
  colors,
  documentHeader,
  fonts,
  formField,
  ruleCard,
  signature,
  table,
  uploadImage,
} from "@/lib/documents/theme/tokens";

type BuildOptions = {
  showCrest?: boolean;
  footerLeft?: string;
};

/** Horizontal space a block may use, in page mm. */
type Area = { x: number; width: number };

/**
 * Smallest piece of a document that is never split. Item positions are relative
 * to the top of the unit; the paginator moves them to their place on the page.
 */
type Unit = {
  height: number;
  items: LayoutItem[];
  gapBefore: number;
  gapAfter: number;
  /** Stays on the same page as the following unit. */
  keepNext?: boolean;
  startPage?: boolean;
};

type Field = { label?: string; value?: string };

const GAP = { text: 1.7, heading: 4.2, field: formField.gap, block: 3.4 } as const;

const unit = (height: number, items: LayoutItem[], extra: Partial<Unit> = {}): Unit => ({
  height,
  items,
  gapBefore: 0,
  gapAfter: 0,
  ...extra,
});

function moveItem(item: LayoutItem, dy: number): LayoutItem {
  switch (item.type) {
    case "line":
      return { ...item, y1: item.y1 + dy, y2: item.y2 + dy };
    case "checkbox":
      return { ...item, y: item.y + dy, labelY: item.labelY + dy };
    default:
      return { ...item, y: item.y + dy };
  }
}

function textItem(
  lines: string[],
  x: number,
  y: number,
  width: number,
  opts: {
    size: number;
    lineHeight: number;
    family?: string;
    style?: FontStyle;
    color?: string;
    align?: "left" | "center" | "right";
  }
): LayoutItem {
  return {
    type: "text",
    x,
    y,
    width,
    fontSize: opts.size,
    fontFamily: opts.family ?? fonts.text,
    fontWeight: opts.style === "bold" ? "bold" : "normal",
    fontStyle: opts.style === "italic" ? "italic" : "normal",
    color: opts.color ?? colors.navy,
    lines,
    lineHeight: opts.lineHeight,
    align: opts.align,
  };
}

const rect = (x: number, y: number, width: number, height: number, fill: string, stroke?: string): LayoutItem => ({
  type: "rect",
  x,
  y,
  width,
  height,
  fill,
  stroke,
  lineWidth: stroke ? 0.25 : undefined,
});

const rule = (x: number, y: number, width: number, stroke: string, lineWidth = 0.25): LayoutItem => ({
  type: "line",
  x1: x,
  y1: y,
  x2: x + width,
  y2: y,
  stroke,
  lineWidth,
});

function styleColor(style: string): string {
  if (style === "beitragHeading") return colors.clubBlue;
  if (style === "subtitle" || style === "signatureLabel") return colors.muted;
  return colors.navy;
}

const isHeadingStyle = (style: string) => style === "bodyBold" || style === "beitragHeading" || style.startsWith("title");

/** Moves a line's top so that text of `size` sits centred in a line box of `lineHeight`. */
const centred = (size: number, lineHeight: number) => (lineHeight - lineHeightFromFontSize(size, 1)) / 2;

// ------------------------------------------------------------------- Text

/** "1.  ", "a) ", "• ": the marker stays left, the text gets a clean hanging indent. */
const LIST_MARKER = /^(\d{1,2}[.)]|[a-z][.)]|[•-])(\s+)(?=\S)/;

function textUnits(
  text: string,
  style: string,
  area: Area,
  opts: { align?: "left" | "center"; keepNext?: boolean; color?: string } = {}
): Unit[] {
  const size = fontSizePt(style);
  const font = fontFamily(style);
  const lineHeight = lineHeightMmForStyle(style);
  const color = opts.color ?? styleColor(style);

  const marker = opts.align === "center" ? null : LIST_MARKER.exec(text);
  const level = marker && /^[a-z]/.test(marker[1]!) ? 1 : 0;
  const markerX = area.x + level * 7;
  const indent = marker ? level * 7 + (/^[•-]/.test(marker[1]!) ? 4.4 : 7) : 0;
  const body = marker ? text.slice(marker[0].length) : text;
  const x = area.x + indent;
  const width = area.width - indent;

  const lines = wrapText(body, width, size, font.family, font.style);
  const heading = isHeadingStyle(style);
  return lines.map((line, i) => {
    const y = centred(size, lineHeight);
    const base = { size, lineHeight, family: font.family, style: font.style, color };
    const items = [textItem([line], x, y, width, { ...base, align: opts.align })];
    if (marker && i === 0) {
      items.unshift(
        textItem([marker[1]!], markerX, y, x - markerX, { ...base, color: heading ? color : colors.clubBlue, style: "bold" })
      );
    }
    const last = i === lines.length - 1;
    return unit(lineHeight, items, {
      gapBefore: i === 0 && heading ? GAP.heading : 0,
      gapAfter: last ? (heading ? 1 : GAP.text) : 0,
      // No single first or last lines, no heading without its text.
      keepNext: last ? heading || opts.keepNext : i === 0 || i === lines.length - 2,
    });
  });
}

function bulletUnits(items: string[], area: Area): Unit[] {
  const size = fontSizePt("body");
  const lineHeight = lineHeightMmForStyle("body");
  const markerX = area.x + 1;
  return items.map((item, index) => {
    const symbol = /^⚽\s+/.exec(item);
    const marker = symbol ? "• ⚽" : "•";
    const x = markerX + (symbol ? 9 : 4.4);
    const width = area.x + area.width - x;
    const lines = wrapText(symbol ? item.slice(symbol[0].length) : item, width, size);
    const y = centred(size, lineHeight);
    return unit(
      lines.length * lineHeight,
      [
        textItem([marker], markerX, y, x - markerX, { size, lineHeight, color: colors.clubBlue }),
        textItem(lines, x, y, width, { size, lineHeight }),
      ],
      { gapAfter: index === items.length - 1 ? GAP.block : 1.2 }
    );
  });
}

// ----------------------------------------------------------------- Header

const CLUB_LINES = [
  { text: "F.C. Arminia Tegel 1977 e.V.", style: "titleSm" },
  { text: "Berliner Straße 71 • 13507 Berlin-Tegel", style: "subtitle" },
  { text: "Tel.: +49 (0)30 - 948 764 60 • Mobil: +49 (0)151 - 677 98 145", style: "subtitle" },
] as const;

/** Crest on the left, text lines beside it, closing rule in club blue. */
function headerUnit(lines: Array<{ text: string; style: string }>, area: Area, withCrest: boolean): Unit {
  const { crestSize, gap, ruleWidth } = documentHeader;
  const textX = area.x + (withCrest ? crestSize + gap : 0);
  const textWidth = area.width - (textX - area.x);

  const rows = lines.map((line, i) => {
    const font = fontFamily(line.style);
    const size = fontSizePt(line.style);
    return {
      lines: wrapText(line.text, textWidth, size, font.family, font.style),
      size,
      font,
      lineHeight: lineHeightMmForStyle(line.style),
      color: styleColor(line.style),
      gap: i === 0 ? 0 : 0.8,
    };
  });
  const textHeight = rows.reduce((sum, row) => sum + row.gap + row.lines.length * row.lineHeight, 0);
  const height = Math.max(withCrest ? crestSize : 0, textHeight);

  const items: LayoutItem[] = [];
  if (withCrest) {
    items.push({ type: "image", x: area.x, y: (height - crestSize) / 2, width: crestSize, height: crestSize, src: assetUrl(assets.crest) });
  }
  let y = (height - textHeight) / 2;
  for (const row of rows) {
    y += row.gap;
    items.push(
      textItem(row.lines, textX, y + centred(row.size, row.lineHeight), textWidth, {
        size: row.size,
        lineHeight: row.lineHeight,
        family: row.font.family,
        style: row.font.style,
        color: row.color,
      })
    );
    y += row.lines.length * row.lineHeight;
  }
  items.push(rule(area.x, height + 3, area.width, colors.clubBlue, ruleWidth));
  return unit(height + 3 + ruleWidth / 2, items, { gapAfter: 5, keepNext: true });
}

/**
 * The blocks before and including the first title form the document header.
 * Their order and wording stay as defined in the content files.
 */
function takeHeader(blocks: DocumentBlock[], area: Area, showCrest: boolean): { units: Unit[]; rest: DocumentBlock[] } {
  const lines: Array<{ text: string; style: string }> = [];
  let crest = showCrest;
  let sawTitle = false;
  let i = 0;
  for (; i < blocks.length; i++) {
    const block = blocks[i]!;
    if (block.type === "title") {
      lines.push({ text: block.text, style: block.style ?? "titleMd" });
      sawTitle = true;
    } else if (block.type === "subtitle") {
      lines.push({ text: block.text, style: "subtitle" });
    } else if (!sawTitle && block.type === "crest") {
      crest = true;
    } else if (!sawTitle && block.type === "paragraph") {
      lines.push({ text: block.text, style: block.style ?? "body" });
    } else if (sawTitle || block.type !== "divider") {
      break;
    }
  }
  if (!sawTitle) return { units: [], rest: blocks };
  return { units: [headerUnit(lines, area, crest)], rest: blocks.slice(i) };
}

function titleUnits(text: string, style: string, area: Area): Unit[] {
  const units = textUnits(text, style, area);
  units[units.length - 1]!.gapAfter = 3;
  return units;
}

// ------------------------------------------------------------------ Forms

/** Labels such as "Name:______" or "Trainer......" already contain their writing line. */
const hasWritingLine = (label?: string) => /_{4,}|\.{6,}/.test(label ?? "");

function fieldHeight(field: Field, width: number): number {
  const inner = width - formField.paddingX * 2;
  if (hasWritingLine(field.label) && !field.value?.trim()) return formField.minHeight;
  const labelLines = field.label ? wrapText(field.label, inner, formField.labelSize).length : 0;
  const valueLines = field.value?.trim() ? wrapText(field.value.trim(), inner, formField.valueSize, fonts.text, "bold").length : 1;
  return Math.max(
    formField.minHeight,
    formField.paddingTop * 2 +
      labelLines * lineHeightFromFontSize(formField.labelSize, 1.2) +
      valueLines * lineHeightFromFontSize(formField.valueSize, 1.2)
  );
}

function fieldItems(field: Field, area: Area, height: number): LayoutItem[] {
  const value = field.value?.trim();
  const x = area.x + formField.paddingX;
  const width = area.width - formField.paddingX * 2;
  const items: LayoutItem[] = [
    rect(area.x, 0, area.width, height, value ? colors.fieldFill : colors.white, colors.fieldLine),
    rule(area.x, height, area.width, value ? colors.clubBlue : colors.fieldLine, 0.5),
  ];

  if (hasWritingLine(field.label) && !value) {
    const size = fontSizePt("body");
    const lineHeight = lineHeightMmForStyle("body");
    const lines = wrapText(field.label!, width, size);
    items.push(textItem(lines, x, height - lines.length * lineHeight - 0.6, width, { size, lineHeight }));
    return items;
  }

  let y = formField.paddingTop;
  if (field.label) {
    const lineHeight = lineHeightFromFontSize(formField.labelSize, 1.2);
    const lines = wrapText(field.label, width, formField.labelSize);
    items.push(textItem(lines, x, y, width, { size: formField.labelSize, lineHeight, color: colors.muted }));
    y += lines.length * lineHeight;
  }
  if (value) {
    const lineHeight = lineHeightFromFontSize(formField.valueSize, 1.2);
    const lines = wrapText(value, width, formField.valueSize, fonts.text, "bold");
    const top = field.label ? y + 0.2 : (height - lines.length * lineHeight) / 2;
    items.push(textItem(lines, x, top + centred(formField.valueSize, lineHeight), width, { size: formField.valueSize, lineHeight, style: "bold" }));
  }
  return items;
}

function columnAreas(area: Area, weights: number[], gap: number): Area[] {
  const total = weights.reduce((a, b) => a + b, 0);
  const usable = area.width - gap * (weights.length - 1);
  let x = area.x;
  return weights.map((weight) => {
    const width = (usable * weight) / total;
    const column = { x, width };
    x += width + gap;
    return column;
  });
}

function fieldRowUnit(fields: Field[], area: Area, weights = fields.map(() => 1)): Unit {
  const columns = columnAreas(area, weights, formField.columnGap);
  const height = Math.max(...fields.map((field, i) => fieldHeight(field, columns[i]!.width)));
  return unit(
    height,
    fields.flatMap((field, i) => fieldItems(field, columns[i]!, height)),
    { gapBefore: GAP.field, gapAfter: GAP.field }
  );
}

/** "m:X d:- w:-", "aktiv X | passiv -": the marked choice is emphasised, the characters stay as they are. */
function choiceItems(text: string, area: Area, height: number, spread: boolean): LayoutItem[] {
  const parts = text.includes(" | ") ? text.split(/\s+(\|)\s+/) : text.split(spread ? /\s{2,}/ : /\s+/);
  const size = spread ? fontSizePt("body") : formField.valueSize - 0.5;
  const lineHeight = lineHeightFromFontSize(size, 1.2);
  const padding = 2;
  const boxes = parts.map((part) => {
    const selected = /[:\s]X$/.test(part);
    const style: FontStyle = selected ? "bold" : "normal";
    return { part, selected, style, width: textWidthMm(part, size, fonts.text, style) + (part === "|" ? 0 : padding * 2) };
  });
  const free = area.width - formField.paddingX * 2 - boxes.reduce((sum, box) => sum + box.width, 0);
  const gap = Math.max(0, Math.min(spread ? 12 : 4, free / Math.max(1, boxes.length - 1)));

  const items: LayoutItem[] = [];
  let x = area.x + formField.paddingX - (boxes[0]?.selected ? 0 : padding);
  for (const box of boxes) {
    if (box.selected) {
      const boxHeight = lineHeight + 1.6;
      items.push(rect(x, (height - boxHeight) / 2, box.width, boxHeight, colors.clubTint, colors.clubBlue));
    }
    items.push(
      textItem([box.part], x, (height - lineHeight) / 2 + centred(size, lineHeight), box.width, {
        size,
        lineHeight,
        style: box.style,
        color: /(^|[:\s])[-|]$/.test(box.part) ? colors.muted : colors.navy,
        align: "center",
      })
    );
    x += box.width + gap;
  }
  return items;
}

function choicesUnit(text: string, area: Area): Unit {
  const height = 9.4;
  return unit(
    height,
    [rect(area.x, 0, area.width, height, colors.fieldFill, colors.fieldLine), ...choiceItems(text, area, height, true)],
    { gapBefore: GAP.field, gapAfter: GAP.field }
  );
}

/** Common label width, so that consecutive date fields line up. */
const SENTENCE_LABEL_WIDTH = 54;

function inlineFieldUnit(block: Extract<DocumentBlock, { type: "inlineField" }>, area: Area): Unit {
  const { label, value, suffix } = block;

  if (suffix) {
    const columns = columnAreas(area, [62, 38], formField.columnGap);
    const single = /^([^:]+:)\s*([^:]*)$/.exec(suffix);
    const second: Field = single ? { label: single[1], value: single[2] } : {};
    const height = Math.max(fieldHeight({ label, value }, columns[0]!.width), fieldHeight(second, columns[1]!.width));
    const items = fieldItems({ label, value }, columns[0]!, height);
    if (single) {
      items.push(...fieldItems(second, columns[1]!, height));
    } else {
      items.push(
        rect(columns[1]!.x, 0, columns[1]!.width, height, value ? colors.fieldFill : colors.white, colors.fieldLine),
        ...choiceItems(suffix, columns[1]!, height, false)
      );
    }
    return unit(height, items, { gapBefore: GAP.field, gapAfter: GAP.field });
  }

  if (label.trim().endsWith(":")) return fieldRowUnit([{ label, value }], area);

  // "Ich erkläre meinen Eintritt zum …": reads as one sentence.
  const size = fontSizePt("body");
  const lineHeight = lineHeightMmForStyle("body");
  const labelWidth = Math.min(Math.max(textWidthMm(label, size) + 3, SENTENCE_LABEL_WIDTH), area.width * 0.5);
  const labelLines = wrapText(label, labelWidth, size);
  const box = { x: area.x + labelWidth, width: Math.min(area.width - labelWidth, 60) };
  const text = value?.trim();
  const valueLines = text ? wrapText(text, box.width - formField.paddingX * 2, formField.valueSize, fonts.text, "bold") : [];
  const valueLineHeight = lineHeightFromFontSize(formField.valueSize, 1.2);
  const height = Math.max(8, labelLines.length * lineHeight, valueLines.length * valueLineHeight + 2);
  const items: LayoutItem[] = [
    textItem(labelLines, area.x, (height - labelLines.length * lineHeight) / 2 + centred(size, lineHeight), labelWidth, { size, lineHeight }),
    rect(box.x, 0, box.width, height, text ? colors.fieldFill : colors.white, colors.fieldLine),
    rule(box.x, height, box.width, text ? colors.clubBlue : colors.fieldLine, 0.5),
  ];
  if (text) {
    items.push(
      textItem(
        valueLines,
        box.x + formField.paddingX,
        (height - valueLines.length * valueLineHeight) / 2 + centred(formField.valueSize, valueLineHeight),
        box.width - formField.paddingX * 2,
        { size: formField.valueSize, lineHeight: valueLineHeight, style: "bold" }
      )
    );
  }
  return unit(height, items, { gapBefore: GAP.field, gapAfter: GAP.field });
}

function checkboxUnit(checked: boolean, text: string, area: Area): Unit {
  const size = fontSizePt("body");
  const lineHeight = lineHeightMmForStyle("body");
  const labelX = area.x + checkbox.size + checkbox.gap;
  const labelWidth = area.x + area.width - labelX;
  const labelLines = wrapText(text, labelWidth, size);
  return unit(
    Math.max(checkbox.size, labelLines.length * lineHeight),
    [
      {
        type: "checkbox",
        x: area.x,
        y: (lineHeight - checkbox.size) / 2,
        size: checkbox.size,
        checked,
        labelLines,
        labelX,
        labelY: centred(size, lineHeight),
        labelWidth,
        fontSize: size,
        lineHeight,
        color: colors.navy,
      },
    ],
    { gapBefore: 2, gapAfter: 2.6 }
  );
}

// ------------------------------------------------------------- Signatures

type SignatureField = Pick<LayoutSignatureItem, "label" | "roleLabel" | "entry">;

function signatureRowUnit(fields: SignatureField[], area: Area, keepNext = false): Unit {
  const columns = columnAreas(area, [1, 1], signature.columnGap);
  const items = fields.map((field, i): LayoutSignatureItem => ({
    type: "signature",
    x: columns[i]!.x,
    y: 0,
    width: columns[i]!.width,
    height: signature.height,
    ...field,
  }));
  return unit(Math.max(...items.map(signatureBlockHeight)), items, { gapBefore: GAP.block, gapAfter: GAP.block, keepNext });
}

function boardSignatureUnits(area: Area): Unit[] {
  const field = (roleLabel: string, id: string): SignatureField => {
    const name = boardMembers.find((b) => b.id === id)?.name ?? "";
    return { label: "", roleLabel, entry: name ? { method: "getippt", value: name, date: "" } : undefined };
  };
  return [
    signatureRowUnit([field("1. Vorsitzender", "vorsitzender-1"), field("Geschäftsführer", "geschaeftsfuehrer")], area, true),
    signatureRowUnit([field("2. Vorsitzender", "vorsitzender-2"), field("3. Vorsitzender", "vorsitzender-3")], area),
  ];
}

function consentFooterUnits(block: Extract<DocumentBlock, { type: "consentFooter" }>, area: Area): Unit[] {
  const divider = unit(0.3, [rule(area.x, 0, area.width, colors.line)], { gapBefore: GAP.block, gapAfter: GAP.block, keepNext: true });
  if (block.blank) {
    return [
      divider,
      borderBoxUnit(
        [
          { type: "formLine", label: "Ort, Datum" },
          { type: "formLine", label: "Unterschrift Spieler:innen (ggf. Erz.berechtigter)" },
        ],
        area
      ),
    ];
  }
  const fields: SignatureField[] = [];
  if (block.signatures?.spieler) fields.push({ label: "Unterschrift Spieler/in", entry: block.signatures.spieler });
  if (block.signatures?.eg) fields.push({ label: "Unterschrift Erziehungsberechtigte/r", entry: block.signatures.eg });
  const place = fieldRowUnit([{ label: "Ort, Datum", value: block.ortDatum }], area);
  if (!fields.length) return [divider, place];
  return [divider, { ...place, keepNext: true }, signatureRowUnit(fields, area)];
}

// ------------------------------------------------------------ Boxes, rows

/** Stacks units into one block that is never split. */
function stack(units: Unit[], paddingY: number): { height: number; items: LayoutItem[] } {
  let y = paddingY;
  const items: LayoutItem[] = [];
  units.forEach((u, i) => {
    if (i > 0) y += Math.max(units[i - 1]!.gapAfter, u.gapBefore);
    items.push(...u.items.map((item) => moveItem(item, y)));
    y += u.height;
  });
  return { height: y + paddingY, items };
}

function borderBoxUnit(children: DocumentBlock[], area: Area): Unit {
  const inner = { x: area.x + 4, width: area.width - 8 };
  const content = stack(children.flatMap((child, i) => blockUnits(child, inner, children[i + 1])), 4);
  return unit(
    content.height,
    [rect(area.x, 0, area.width, content.height, colors.fieldFill, colors.fieldLine), ...content.items],
    { gapBefore: GAP.block, gapAfter: GAP.block }
  );
}

function contactBoxUnit(title: string, lines: string[], area: Area): Unit {
  const inner = { x: area.x + 5, width: area.width - 9 };
  const units = [title, ...lines].flatMap((line, i) => textUnits(line, i === 0 ? "bodyBold" : "body", inner));
  const content = stack(units.map((u) => ({ ...u, gapBefore: 0 })), 2.8);
  return unit(
    content.height,
    [
      rect(area.x, 0, area.width, content.height, colors.fieldFill, colors.line),
      rect(area.x, 0, 1.2, content.height, colors.clubBlue),
      ...content.items,
    ],
    { gapBefore: GAP.block, gapAfter: GAP.block }
  );
}

function sectionBarUnit(text: string, area: Area): Unit {
  const size = fontSizePt("sectionBar");
  const lineHeight = lineHeightMmForStyle("sectionBar");
  const { family, style } = fontFamily("sectionBar");
  const x = area.x + 4;
  const width = area.width - 7;
  const lines = wrapText(text.toUpperCase(), width, size, family, style);
  const height = lines.length * lineHeight + 2.8;
  return unit(
    height,
    [
      rect(area.x, 0, area.width, height, colors.clubTint),
      rect(area.x, 0, 1.2, height, colors.clubBlue),
      textItem(lines, x, 1.4 + centred(size, lineHeight), width, { size, lineHeight, family, style }),
    ],
    { gapBefore: 5, gapAfter: 2.6, keepNext: true }
  );
}

function ruleCardUnit(block: Extract<DocumentBlock, { type: "ruleCard" }>, area: Area, next?: DocumentBlock): Unit {
  const size = fontSizePt("body");
  const lineHeight = lineHeightMmForStyle("body");
  const warning = block.variant === "warning";
  const x = area.x + ruleCard.padding + ruleCard.iconSize + ruleCard.gap;
  const width = area.x + area.width - x - ruleCard.padding;
  const lines = wrapText(block.text, width, size);
  const textHeight = lines.length * lineHeight;
  const height = Math.max(ruleCard.iconSize, textHeight) + ruleCard.padding * 2;

  const items: LayoutItem[] = [];
  if (warning) {
    items.push(rect(area.x, 0, area.width, height, colors.red50, colors.red200), rect(area.x, 0, 1.2, height, colors.red700));
  }
  if (block.icon) {
    items.push({
      type: "image",
      x: area.x + ruleCard.padding,
      y: (height - ruleCard.iconSize) / 2,
      width: ruleCard.iconSize,
      height: ruleCard.iconSize,
      src: block.icon,
    });
  }
  items.push(textItem(lines, x, (height - textHeight) / 2 + centred(size, lineHeight), width, { size, lineHeight }));
  if (!warning && next?.type === "ruleCard") {
    items.push(rule(area.x, height, area.width, colors.line));
  }
  return unit(height, items, { gapAfter: next?.type === "ruleCard" ? 0 : GAP.block });
}

function tableRowUnit(block: Extract<DocumentBlock, { type: "table" }>, area: Area, next?: DocumentBlock): Unit {
  const size = table.fontSize;
  const lineHeight = lineHeightFromFontSize(size, 1.3);
  const style: FontStyle = block.header ? "bold" : "normal";
  const columns = columnAreas(area, [40, 20, 20, 20], 0);
  const cells = block.cols.map((col, i) =>
    wrapText(col, columns[i]!.width - table.paddingX * 2, size, fonts.text, style)
  );
  const height = Math.max(...cells.map((lines) => lines.length)) * lineHeight + table.paddingY * 2;

  const items: LayoutItem[] = block.header ? [rect(area.x, 0, area.width, height, colors.navy)] : [];
  cells.forEach((lines, i) => {
    items.push(
      textItem(lines, columns[i]!.x + table.paddingX, table.paddingY + centred(size, lineHeight), columns[i]!.width - table.paddingX * 2, {
        size,
        lineHeight,
        style,
        color: block.header ? colors.white : colors.navy,
        align: i === 0 ? "left" : "right",
      })
    );
  });
  const lastRow = next?.type !== "table";
  if (!block.header) {
    items.push(rule(area.x, height, area.width, lastRow ? colors.clubBlue : colors.line, lastRow ? 0.4 : 0.25));
  }
  return unit(height, items, { gapBefore: 0, gapAfter: lastRow ? GAP.block : 0, keepNext: block.header });
}

function uploadPageUnits(block: Extract<DocumentBlock, { type: "uploadPage" }>, area: Area): Unit[] {
  return [
    { ...headerUnit([...CLUB_LINES], area, true), startPage: true },
    ...titleUnits(block.title, "titleMd", area),
    { ...fieldRowUnit([{ label: "Dateiname", value: block.filename }], area), keepNext: true },
    unit(
      uploadImage.maxHeight,
      [
        {
          type: "image",
          x: area.x,
          y: 0,
          width: area.width,
          height: uploadImage.maxHeight,
          src: block.imageSrc,
          position: "top",
        },
      ],
      { gapBefore: GAP.block, gapAfter: GAP.block }
    ),
  ];
}

// ------------------------------------------------------------------ Build

const isSignature = (block?: DocumentBlock) =>
  block?.type === "signatureRow" || block?.type === "signatureBlock" || block?.type === "boardSignatures";

function blockUnits(block: DocumentBlock, area: Area, next?: DocumentBlock): Unit[] {
  switch (block.type) {
    case "title":
      return titleUnits(block.text, block.style ?? "titleMd", area);
    case "subtitle":
      return textUnits(block.text, "subtitle", area);
    case "paragraph":
      if (block.style === "choices") return [choicesUnit(block.text, area)];
      return textUnits(block.text, block.style ?? "body", area, {
        keepNext:
          block.keepWithNext ||
          isSignature(next) ||
          next?.type === "table" ||
          (block.text.trim().endsWith(":") && next !== undefined),
      });
    case "sectionBar":
      return [sectionBarUnit(block.text, area)];
    case "sectionHeading":
      return textUnits(block.text, "bodyBold", area, { color: colors.clubBlue });
    case "bulletList":
      return bulletUnits(block.items, area);
    case "spacer":
      return [unit(0, [], { gapBefore: block.height, gapAfter: block.height })];
    case "pageBreak":
      return [unit(0, [], { startPage: true })];
    case "crest":
      return [
        unit(
          documentHeader.crestSize,
          [
            {
              type: "image",
              x: block.centered ? A4.width / 2 - documentHeader.crestSize / 2 : area.x,
              y: 0,
              width: documentHeader.crestSize,
              height: documentHeader.crestSize,
              src: assetUrl(assets.crest),
            },
          ],
          { gapAfter: GAP.block }
        ),
      ];
    case "letterhead":
      return [headerUnit([...CLUB_LINES], area, true)];
    case "clubFormHeader":
      return [headerUnit([...CLUB_LINES], area, true), ...titleUnits(block.title, "titleMd", area)];
    case "formLine":
      return [fieldRowUnit([{ label: block.label, value: block.value }], area)];
    case "inlineField":
      return [{ ...inlineFieldUnit(block, area), keepNext: isSignature(next) }];
    case "formRow":
      return [
        fieldRowUnit(
          block.columns.map((col) => ({ label: col.label, value: col.inline ? [col.value, col.suffix].filter(Boolean).join(" ") : col.value })),
          area
        ),
      ];
    case "checkboxLine":
      return [checkboxUnit(block.checked ?? false, block.text, area)];
    case "signatureRow": {
      const fields: SignatureField[] = [
        { label: block.left ?? "Unterschrift des Antragstellers", entry: block.leftSignature },
      ];
      if (block.right) fields.push({ label: block.right, entry: block.rightSignature });
      return [signatureRowUnit(fields, area)];
    }
    case "signatureBlock":
      return [signatureRowUnit([{ label: block.label, entry: block.signature }], area)];
    case "boardSignatures":
      return boardSignatureUnits(area);
    case "consentFooter":
      return consentFooterUnits(block, area);
    case "contactBox":
      return [contactBoxUnit(block.title, block.lines, area)];
    case "borderBox":
      return [borderBoxUnit(block.children, area)];
    case "ruleCard":
      return [ruleCardUnit(block, area, next)];
    case "table":
      return [tableRowUnit(block, area, next)];
    case "image":
      return [
        unit(
          block.height,
          [
            {
              type: "image",
              x: block.centered ? A4.width / 2 - block.width / 2 : area.x,
              y: 0,
              width: block.width,
              height: block.height,
              src: block.src,
            },
          ],
          { gapAfter: GAP.block }
        ),
      ];
    case "uploadPage":
      return uploadPageUnits(block, area);
    case "footerNote":
      return textUnits(block.text, "body", area, { color: colors.muted });
    case "divider":
      return [unit(0.3, [rule(area.x, 0, area.width, colors.line)], { gapBefore: GAP.block, gapAfter: GAP.block })];
  }
}

function paginate(units: Unit[]): LayoutItem[][] {
  const top = pageMargins.top;
  const limit = bottomLimit();
  const pages: LayoutItem[][] = [[]];
  let y: number = top;

  units.forEach((current, i) => {
    let page = pages[pages.length - 1]!;
    if (current.startPage && page.length > 0) {
      page = [];
      pages.push(page);
      y = top;
    }
    let gap = page.length > 0 ? Math.max(units[i - 1]?.gapAfter ?? 0, current.gapBefore) : 0;

    // Height up to the first point where a page break is allowed again.
    let chain = current.height;
    for (let j = i; units[j]!.keepNext && units[j + 1] && !units[j + 1]!.startPage; j++) {
      chain += Math.max(units[j]!.gapAfter, units[j + 1]!.gapBefore) + units[j + 1]!.height;
    }
    const needed = chain <= limit - top ? chain : current.height;

    if (page.length > 0 && y + gap + needed > limit) {
      page = [];
      pages.push(page);
      y = top;
      gap = 0;
    }
    y += gap;
    page.push(...current.items.map((item) => moveItem(item, y)));
    y += current.height;
  });

  return pages.length > 1 ? pages.filter((page) => page.length > 0) : pages;
}

/** Colour band at the top and rule above the page number. */
function pageFrame(): LayoutItem[] {
  return [
    rect(0, 0, A4.width, pageChrome.headerHeight, colors.navy),
    rect(0, pageChrome.headerHeight, A4.width, pageChrome.accentHeight, colors.clubBlue),
    rule(pageMargins.horizontal, pageChrome.footerRuleY, A4.width - pageMargins.horizontal * 2, colors.line, 0.3),
  ];
}

export function buildDocumentLayout(blocks: DocumentBlock[], options: BuildOptions = {}): LayoutDocument {
  const { x, width } = contentArea();
  const area = { x, width };

  // Documents with a letterhead already show the crest there.
  const units: Unit[] = [];
  let rest = blocks;
  const first = blocks[0]?.type;
  if (first === "letterhead") {
    units.push(...blockUnits(blocks[0]!, area));
    const header = takeHeader(blocks.slice(1), area, false);
    units.push(...header.units);
    rest = header.rest;
  } else if (first !== "clubFormHeader" && first !== "uploadPage") {
    const header = takeHeader(blocks, area, options.showCrest ?? false);
    units.push(...header.units);
    rest = header.rest;
  }
  units.push(...rest.flatMap((block, i) => blockUnits(block, area, rest[i + 1])));

  const pages = paginate(units);
  return {
    pages: pages.map(
      (items, i): LayoutPage => ({
        pageNumber: i + 1,
        items: [...pageFrame(), ...items],
        footerLeft: options.footerLeft,
        footerRight: `Seite ${i + 1} von ${pages.length}`,
        showCrest: options.showCrest && i === 0,
      })
    ),
  };
}

export { assertLayoutGeometry, validateLayoutGeometry } from "@/lib/documents/layout/coordinates";
