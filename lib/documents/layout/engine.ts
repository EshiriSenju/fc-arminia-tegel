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
} from "@/lib/documents/layout/measure";
import { boardSignatureBlockHeight } from "@/lib/documents/layout/signatureLayout";
import type { LayoutDocument, LayoutItem, LayoutPage } from "@/lib/documents/layout/types";
import { A4, bottomLimit, contentArea, pageMargins } from "@/lib/documents/theme/a4";
import { assetUrl } from "@/lib/documents/theme/fonts";
import { checkbox, colors, crest, formLine, ruleCard, signature, spacing, table } from "@/lib/documents/theme/tokens";

type BuildOptions = {
  showCrest?: boolean;
  footerLeft?: string;
};

class LayoutBuilder {
  pages: LayoutPage[] = [];
  private y = 0;
  private contentX: number;
  private contentWidth: number;
  private readonly options: BuildOptions;
  private totalPages = 1;

  constructor(options: BuildOptions = {}) {
    this.options = options;
    const area = contentArea();
    this.contentX = area.x;
    this.contentWidth = area.width;
    this.newPage(true);
  }

  private newPage(isFirst = false): void {
    if (!isFirst) this.totalPages++;
    this.pages.push({
      pageNumber: this.totalPages,
      items: [],
      footerLeft: this.options.footerLeft,
      showCrest: this.options.showCrest && isFirst,
    });
    this.y = pageMargins.top + (isFirst && this.options.showCrest ? crest.height + spacing.md : 0);
  }

  private ensureSpace(height: number): void {
    if (this.y + height > bottomLimit()) {
      this.newPage();
    }
  }

  private push(item: LayoutItem): void {
    this.currentPage().items.push(item);
  }

  private currentPage(): LayoutPage {
    return this.pages[this.pages.length - 1]!;
  }

  private addTextLines(
    lines: string[],
    style: string,
    opts: { x?: number; width?: number; align?: "left" | "center" | "right"; underline?: boolean; color?: string } = {}
  ): void {
    const fs = fontSizePt(style);
    const { family, style: fontStyle } = fontFamily(style);
    const lh = lineHeightMmForStyle(style);
    const x = opts.x ?? this.contentX;
    const width = opts.width ?? this.contentWidth;
    const color = opts.color ?? colors.navy;

    for (const line of lines) {
      this.ensureSpace(lh);
      this.push({
        type: "text",
        x,
        y: this.y,
        width,
        fontSize: fs,
        fontFamily: family,
        fontWeight: fontStyle === "bold" || fontStyle === "bolditalic" ? "bold" : "normal",
        fontStyle: fontStyle === "italic" || fontStyle === "bolditalic" ? "italic" : "normal",
        color,
        lines: [line],
        lineHeight: lh,
        align: opts.align,
        underline: opts.underline,
      });
      this.y += lh;
    }
  }

  private addParagraph(text: string, style = "body", opts?: { align?: "left" | "center"; underline?: boolean }): void {
    const fs = fontSizePt(style);
    const { family, style: fontStyle } = fontFamily(style);
    const lh = lineHeightMmForStyle(style);
    const lines = wrapText(text, this.contentWidth, fs, family, fontStyle);
    const color =
      style === "beitragHeading" || style === "titleSm"
        ? colors.clubBlue
        : style === "subtitle" || style === "signatureLabel"
          ? colors.muted
          : colors.navy;

    for (const line of lines) {
      this.ensureSpace(lh);
      this.push({
        type: "text",
        x: this.contentX,
        y: this.y,
        width: this.contentWidth,
        fontSize: fs,
        fontFamily: family,
        fontWeight: fontStyle === "bold" || fontStyle === "bolditalic" ? "bold" : "normal",
        fontStyle: fontStyle === "italic" || fontStyle === "bolditalic" ? "italic" : "normal",
        color,
        lines: [line],
        lineHeight: lh,
        align: opts?.align,
        underline: opts?.underline,
      });
      this.y += lh;
    }
    this.y += spacing.xs;
  }

  build(blocks: DocumentBlock[]): LayoutDocument {
    for (const block of blocks) {
      this.renderBlock(block);
    }

    while (this.pages.length > 1) {
      const last = this.pages[this.pages.length - 1]!;
      if (last.items.length > 0) break;
      this.pages.pop();
    }

    const pageCount = this.pages.length;
    for (let i = 0; i < this.pages.length; i++) {
      const page = this.pages[i]!;
      page.pageNumber = i + 1;
      page.footerRight = `Seite ${page.pageNumber} von ${pageCount}`;
      if (page.showCrest) {
        page.items.unshift({
          type: "image",
          x: A4.width / 2 - crest.width / 2,
          y: pageMargins.top,
          width: crest.width,
          height: crest.height,
          src: assetUrl(assets.crest),
        });
      }
    }

    return { pages: this.pages };
  }

  private renderBlock(block: DocumentBlock): void {
    switch (block.type) {
      case "title":
        this.addParagraph(block.text, block.style ?? "titleMd", {
          align: block.align ?? "center",
          underline: block.underline,
        });
        this.y += spacing.xs;
        break;
      case "subtitle":
        this.addParagraph(block.text, "subtitle", { align: "center" });
        break;
      case "paragraph":
        this.addParagraph(block.text, block.style ?? "body");
        break;
      case "sectionBar": {
        const fs = fontSizePt("sectionBar");
        const lh = lineHeightMmForStyle("sectionBar");
        const barHeight = lh + spacing.sm * 2;
        this.ensureSpace(barHeight + spacing.md);
        this.push({
          type: "rect",
          x: this.contentX,
          y: this.y,
          width: this.contentWidth,
          height: barHeight,
          fill: colors.clubTint,
          stroke: colors.clubBlue,
          lineWidth: 0.8,
        });
        this.push({
          type: "rect",
          x: this.contentX,
          y: this.y,
          width: 1,
          height: barHeight,
          fill: colors.clubBlue,
        });
        const lines = wrapText(block.text.toUpperCase(), this.contentWidth - spacing.md, fs, "helvetica", "bold");
        this.push({
          type: "text",
          x: this.contentX + spacing.sm,
          y: this.y + spacing.xs,
          width: this.contentWidth - spacing.md,
          fontSize: fs,
          fontFamily: "helvetica",
          fontWeight: "bold",
          color: colors.navy,
          lines,
          lineHeight: lh,
        });
        this.y += barHeight + spacing.sm;
        break;
      }
      case "bulletList":
        for (const item of block.items) {
          const fs = fontSizePt("body");
          const lh = lineHeightMmForStyle("body");
          const lines = wrapText(item, this.contentWidth - spacing.lg, fs, "helvetica", "normal");
          for (let i = 0; i < lines.length; i++) {
            this.ensureSpace(lh);
            const prefix = i === 0 ? "• " : "  ";
            this.push({
              type: "text",
              x: this.contentX + spacing.sm,
              y: this.y,
              width: this.contentWidth - spacing.lg,
              fontSize: fs,
              fontFamily: "helvetica",
              color: colors.navy,
              lines: [`${prefix}${lines[i]}`],
              lineHeight: lh,
            });
            this.y += lh;
          }
        }
        this.y += spacing.xs;
        break;
      case "spacer":
        this.y += block.height;
        break;
      case "pageBreak":
        if (this.currentPage().items.length > 0) {
          this.newPage();
        }
        break;
      case "crest":
        if (block.centered) {
          this.ensureSpace(crest.height + spacing.md);
          this.push({
            type: "image",
            x: A4.width / 2 - crest.width / 2,
            y: this.y,
            width: crest.width,
            height: crest.height,
            src: assetUrl(assets.crest),
          });
          this.y += crest.height + spacing.md;
        }
        break;
      case "letterhead":
        this.addParagraph("F.C. Arminia Tegel 1977 e.V.", "titleSm", { align: "center" });
        this.addParagraph("Berliner Straße 71 • 13507 Berlin-Tegel", "subtitle", { align: "center" });
        this.addParagraph("Tel.: +49 (0)30 - 948 764 60 • Mobil: +49 (0)151 - 677 98 145", "subtitle", {
          align: "center",
        });
        this.push({
          type: "line",
          x1: this.contentX,
          y1: this.y,
          x2: this.contentX + this.contentWidth,
          y2: this.y,
          stroke: colors.line,
        });
        this.y += spacing.lg;
        break;
      case "formLine":
        this.renderFormLine(block.label, block.value);
        break;
      case "inlineField":
        this.renderInlineField(block.label, block.value, block.suffix);
        break;
      case "formRow":
        this.renderFormRow(block.columns);
        break;
      case "checkboxLine":
        this.renderCheckbox(block.checked ?? false, block.text);
        break;
      case "signatureRow":
        this.renderSignatureRow(block);
        break;
      case "signatureBlock":
        this.renderSignatureBlock(block.label, block.signature);
        break;
      case "contactBox":
        this.renderContactBox(block.title, block.lines);
        break;
      case "sectionHeading":
        this.addParagraph(block.text, "bodyBold", { underline: true });
        break;
      case "ruleCard":
        this.renderRuleCard(block);
        break;
      case "table":
        this.renderTable(block);
        break;
      case "boardSignatures":
        this.renderBoardSignatures();
        break;
      case "consentFooter":
        this.renderConsentFooter(block);
        break;
      case "borderBox":
        this.renderBorderBox(block.children);
        break;
      case "image":
        this.ensureSpace(block.height + spacing.md);
        this.push({
          type: "image",
          x: block.centered ? A4.width / 2 - block.width / 2 : this.contentX,
          y: this.y,
          width: block.width,
          height: block.height,
          src: block.src,
        });
        this.y += block.height + spacing.md;
        break;
      case "uploadPage":
        this.renderUploadPage(block);
        break;
      case "footerNote":
        this.addParagraph(block.text, "body");
        break;
      case "clubFormHeader":
        this.renderClubFormHeader(block.title);
        break;
      case "divider":
        this.push({
          type: "line",
          x1: this.contentX,
          y1: this.y,
          x2: this.contentX + this.contentWidth,
          y2: this.y,
          stroke: colors.line,
        });
        this.y += spacing.lg;
        break;
    }
  }

  private renderFormLine(label?: string, value?: string): void {
    const fs = fontSizePt("formLabel");
    const lh = lineHeightMmForStyle("formLabel");
    if (label) {
      this.ensureSpace(lh);
      this.push({
        type: "text",
        x: this.contentX,
        y: this.y,
        width: this.contentWidth,
        fontSize: fs,
        fontFamily: "helvetica",
        color: colors.navy,
        lines: [label],
        lineHeight: lh,
      });
      this.y += lh;
    }
    const display = value?.trim() || " ";
    this.ensureSpace(formLine.minHeight);
    this.push({
      type: "line",
      x1: this.contentX,
      y1: this.y + formLine.minHeight - spacing.xs,
      x2: this.contentX + this.contentWidth,
      y2: this.y + formLine.minHeight - spacing.xs,
      stroke: value?.trim() ? colors.clubBlue : "#08182f66",
    });
    if (value?.trim()) {
      this.push({
        type: "text",
        x: this.contentX,
        y: this.y,
        width: this.contentWidth,
        fontSize: fs,
        fontFamily: "helvetica",
        fontWeight: "bold",
        color: colors.navy,
        lines: [display],
        lineHeight: lh,
      });
    }
    this.y += formLine.minHeight + spacing.xs;
  }

  private renderInlineField(label: string, value?: string, suffix?: string): void {
    const fs = fontSizePt("formLabel");
    const lh = lineHeightMmForStyle("formLabel");
    const labelW = textWidthMm(`${label} `, fs, "helvetica", "normal");
    const suffixW = suffix ? textWidthMm(` ${suffix}`, fs, "helvetica", "normal") : 0;
    const fieldWidth = this.contentWidth - labelW - suffixW - spacing.sm;
    const rowHeight = Math.max(formLine.minHeight, lh);

    this.ensureSpace(rowHeight + spacing.xs);
    this.push({
      type: "text",
      x: this.contentX,
      y: this.y,
      width: labelW,
      fontSize: fs,
      fontFamily: "helvetica",
      color: colors.navy,
      lines: [`${label} `],
      lineHeight: lh,
    });
    this.push({
      type: "line",
      x1: this.contentX + labelW,
      y1: this.y + rowHeight - spacing.xs,
      x2: this.contentX + labelW + fieldWidth,
      y2: this.y + rowHeight - spacing.xs,
      stroke: value?.trim() ? colors.clubBlue : "#08182f66",
    });
    if (value?.trim()) {
      this.push({
        type: "text",
        x: this.contentX + labelW,
        y: this.y,
        width: fieldWidth,
        fontSize: fs,
        fontFamily: "helvetica",
        fontWeight: "bold",
        color: colors.navy,
        lines: [value.trim()],
        lineHeight: lh,
      });
    }
    if (suffix) {
      this.push({
        type: "text",
        x: this.contentX + labelW + fieldWidth,
        y: this.y,
        width: suffixW,
        fontSize: fs,
        fontFamily: "helvetica",
        color: colors.navy,
        lines: [` ${suffix}`],
        lineHeight: lh,
      });
    }
    this.y += rowHeight + spacing.xs;
  }

  private renderFormRow(columns: Array<{ label?: string; value?: string; suffix?: string; inline?: boolean }>): void {
    const colWidth = (this.contentWidth - spacing.lg) / columns.length;
    const startY = this.y;
    let maxY = startY;

    const savedX = this.contentX;
    const savedWidth = this.contentWidth;
    columns.forEach((col, i) => {
      this.y = startY;
      this.contentX = savedX + i * (colWidth + spacing.lg);
      this.contentWidth = colWidth;
      if (col.inline && col.label) {
        this.renderInlineField(col.label, col.value, col.suffix);
      } else if (col.label && !col.value && col.label.includes("_")) {
        this.renderFormLine(col.label);
      } else {
        this.renderFormLine(col.label, col.value);
      }
      maxY = Math.max(maxY, this.y);
    });
    this.contentX = savedX;
    this.contentWidth = savedWidth;
    this.y = maxY;
  }

  private renderCheckbox(checked: boolean, text: string): void {
    const fs = fontSizePt("body");
    const lh = lineHeightMmForStyle("body");
    const labelWidth = this.contentWidth - checkbox.size - checkbox.gap;
    const lines = wrapText(text, labelWidth, fs, "helvetica", "normal");
    const totalHeight = Math.max(checkbox.size, lines.length * lh);

    this.ensureSpace(totalHeight + spacing.sm);
    this.push({
      type: "checkbox",
      x: this.contentX,
      y: this.y,
      size: checkbox.size,
      checked,
      labelLines: lines,
      labelX: this.contentX + checkbox.size + checkbox.gap,
      labelY: this.y,
      labelWidth,
      fontSize: fs,
      lineHeight: lh,
      color: colors.navy,
    });
    this.y += totalHeight + spacing.sm;
  }

  private renderSignatureRow(block: Extract<DocumentBlock, { type: "signatureRow" }>): void {
    const colWidth = (this.contentWidth - spacing.xl) / 2;
    const h = signature.height + spacing.lg;
    this.ensureSpace(h);

    const leftX = this.contentX;
    const rightX = this.contentX + colWidth + spacing.xl;

    this.push({
      type: "signature",
      x: leftX,
      y: this.y,
      width: colWidth,
      height: signature.height,
      label: block.left ?? "Unterschrift des Antragstellers",
      entry: block.leftSignature,
    });

    if (block.right) {
      this.push({
        type: "signature",
        x: rightX,
        y: this.y,
        width: colWidth,
        height: signature.height,
        label: block.right,
        entry: block.rightSignature,
      });
    }

    this.y += h;
  }

  private renderSignatureBlock(label: string, entry?: Extract<DocumentBlock, { type: "signatureBlock" }>["signature"]): void {
    this.ensureSpace(signature.height + spacing.lg);
    this.push({
      type: "signature",
      x: this.contentX,
      y: this.y,
      width: this.contentWidth,
      height: signature.height,
      label,
      entry,
    });
    this.y += signature.height + spacing.lg;
  }

  private renderContactBox(title: string, lines: string[]): void {
    const fs = fontSizePt("body");
    const lh = lineHeightMmForStyle("body");
    let boxHeight = lh + spacing.md;
    for (const _line of lines) {
      boxHeight += formLine.minHeight + spacing.xs;
    }
    boxHeight += spacing.md;

    this.ensureSpace(boxHeight + spacing.sm);
    this.push({
      type: "rect",
      x: this.contentX,
      y: this.y,
      width: this.contentWidth,
      height: boxHeight,
      stroke: "#08182f66",
    });
    this.push({
      type: "text",
      x: this.contentX + spacing.sm,
      y: this.y + spacing.xs,
      width: this.contentWidth - spacing.md,
      fontSize: fs,
      fontFamily: "helvetica",
      fontWeight: "bold",
      color: colors.navy,
      lines: [title],
      lineHeight: lh,
    });
    let innerY = this.y + lh + spacing.sm;
    for (const line of lines) {
      this.push({
        type: "text",
        x: this.contentX + spacing.sm,
        y: innerY,
        width: this.contentWidth - spacing.md,
        fontSize: fs,
        fontFamily: "helvetica",
        color: colors.navy,
        lines: [line],
        lineHeight: lh,
      });
      innerY += lh + spacing.xs;
      this.push({
        type: "line",
        x1: this.contentX + spacing.sm,
        y1: innerY,
        x2: this.contentX + this.contentWidth - spacing.sm,
        y2: innerY,
        stroke: "#08182f66",
      });
      innerY += spacing.sm;
    }
    this.y += boxHeight + spacing.sm;
  }

  private renderRuleCard(block: Extract<DocumentBlock, { type: "ruleCard" }>): void {
    const fs = fontSizePt("body");
    const lh = lineHeightMmForStyle("body");
    const textWidth = this.contentWidth - ruleCard.iconSize - ruleCard.gap - ruleCard.padding * 2;
    const lines = wrapText(block.text, textWidth, fs, "helvetica", "normal");
    const cardHeight = Math.max(ruleCard.iconSize + ruleCard.padding, lines.length * lh + ruleCard.padding * 2);

    this.ensureSpace(cardHeight + spacing.sm);
    const isWarning = block.variant === "warning";
    this.push({
      type: "rect",
      x: this.contentX,
      y: this.y,
      width: this.contentWidth,
      height: cardHeight,
      stroke: isWarning ? colors.red200 : colors.line,
      fill: isWarning ? colors.red50 : colors.white,
      borderRadius: ruleCard.borderRadius,
    });
    if (block.icon) {
      this.push({
        type: "image",
        x: this.contentX + ruleCard.padding,
        y: this.y + ruleCard.padding,
        width: ruleCard.iconSize,
        height: ruleCard.iconSize,
        src: block.icon,
      });
    }
    this.push({
      type: "text",
      x: this.contentX + ruleCard.padding + ruleCard.iconSize + ruleCard.gap,
      y: this.y + ruleCard.padding,
      width: textWidth,
      fontSize: fs,
      fontFamily: "helvetica",
      color: colors.navy,
      lines,
      lineHeight: lh,
    });
    this.y += cardHeight + spacing.sm;
  }

  private renderTable(block: Extract<DocumentBlock, { type: "table" }>): void {
    const fs = table.fontSize;
    const lh = lineHeightFromFontSize(fs);
    const rowH = lh + table.rowPadding * 2;
    this.ensureSpace(rowH);
    const colWidths = [this.contentWidth * 0.4, this.contentWidth * 0.2, this.contentWidth * 0.2, this.contentWidth * 0.2];
    let x = this.contentX;
    block.cols.forEach((col, i) => {
      this.push({
        type: "text",
        x: x + table.rowPadding,
        y: this.y + table.rowPadding,
        width: colWidths[i]! - table.rowPadding * 2,
        fontSize: fs,
        fontFamily: "helvetica",
        fontWeight: block.header ? "bold" : "normal",
        color: block.header ? colors.clubBlue : colors.navy,
        lines: [col],
        lineHeight: lh,
        align: i === 0 ? "left" : "right",
      });
      x += colWidths[i]!;
    });
    this.push({
      type: "line",
      x1: this.contentX,
      y1: this.y + rowH,
      x2: this.contentX + this.contentWidth,
      y2: this.y + rowH,
      stroke: colors.line,
    });
    if (block.header) {
      this.push({
        type: "rect",
        x: this.contentX,
        y: this.y,
        width: this.contentWidth,
        height: rowH,
        fill: colors.clubTint,
      });
    }
    this.y += rowH;
  }

  private renderBoardSignatures(): void {
    const members = [
      { roleLabel: "1. Vorsitzender", id: "vorsitzender-1" },
      { roleLabel: "Geschäftsführer", id: "geschaeftsfuehrer" },
      { roleLabel: "2. Vorsitzender", id: "vorsitzender-2" },
      { roleLabel: "3. Vorsitzender", id: "vorsitzender-3" },
    ];
    const colWidth = (this.contentWidth - spacing.xl) / 2;
    const blockHeight = boardSignatureBlockHeight();
    const rowHeight = blockHeight + spacing.lg;

    for (let row = 0; row < 2; row++) {
      this.ensureSpace(rowHeight);
      for (let col = 0; col < 2; col++) {
        const member = members[row * 2 + col]!;
        const name = boardMembers.find((b) => b.id === member.id)?.name ?? "";
        const x = this.contentX + col * (colWidth + spacing.xl);
        this.push({
          type: "signature",
          x,
          y: this.y,
          width: colWidth,
          height: signature.height,
          roleLabel: member.roleLabel,
          label: "",
          entry: name
            ? { method: "getippt", value: name, date: "" }
            : undefined,
        });
      }
      this.y += rowHeight;
    }
  }

  private renderConsentFooter(block: Extract<DocumentBlock, { type: "consentFooter" }>): void {
    this.y += spacing.lg;
    this.push({
      type: "line",
      x1: this.contentX,
      y1: this.y,
      x2: this.contentX + this.contentWidth,
      y2: this.y,
      stroke: colors.line,
    });
    this.y += spacing.lg;

    if (block.blank) {
      this.renderBorderBox([
        { type: "formLine", label: "Ort, Datum" },
        { type: "formLine", label: "Unterschrift Spieler:innen (ggf. Erz.berechtigter)" },
      ]);
      return;
    }

    const colWidth = (this.contentWidth - spacing.xl) / 2;
    this.ensureSpace(signature.height + spacing.lg);
    this.renderFormLine("Ort, Datum", block.ortDatum);
    if (block.signatures?.spieler) {
      this.renderSignatureBlock("Unterschrift Spieler/in", block.signatures.spieler);
    }
    if (block.signatures?.eg) {
      this.renderSignatureBlock("Unterschrift Erziehungsberechtigte/r", block.signatures.eg);
    }
    void colWidth;
  }

  private renderBorderBox(children: DocumentBlock[]): void {
    const startY = this.y;
    for (const child of children) {
      this.renderBlock(child);
    }
    const boxHeight = this.y - startY + spacing.md;
    this.push({
      type: "rect",
      x: this.contentX,
      y: startY,
      width: this.contentWidth,
      height: boxHeight,
      stroke: "#08182f66",
    });
    this.y = startY + boxHeight + spacing.sm;
  }

  private renderUploadPage(block: Extract<DocumentBlock, { type: "uploadPage" }>): void {
    const page = this.currentPage();
    const hasContent = page.items.length > 0 || this.y > pageMargins.top + 0.5;
    if (hasContent) {
      this.newPage();
    }
    this.renderClubFormHeader(block.title);
    this.renderFormLine("Dateiname", block.filename);
    const maxH = 420 * 0.352778;
    const imgW = this.contentWidth;
    this.ensureSpace(maxH + spacing.lg);
    this.push({
      type: "image",
      x: this.contentX,
      y: this.y,
      width: imgW,
      height: maxH,
      src: block.imageSrc,
    });
    this.y += maxH + spacing.lg;
  }

  private renderClubFormHeader(title: string): void {
    this.addParagraph("F.C. Arminia Tegel 1977 e.V.", "titleSm", { align: "center" });
    this.addParagraph("Berliner Straße 71 • 13507 Berlin-Tegel", "subtitle", { align: "center" });
    this.addParagraph("Tel.: +49 (0)30 - 948 764 60 • Mobil: +49 (0)151 - 677 98 145", "subtitle", {
      align: "center",
    });
    this.push({
      type: "line",
      x1: this.contentX,
      y1: this.y,
      x2: this.contentX + this.contentWidth,
      y2: this.y,
      stroke: colors.line,
    });
    this.y += spacing.lg;
    this.addParagraph(title, "titleMd", { align: "center" });
  }
}

export function buildDocumentLayout(
  blocks: DocumentBlock[],
  options: BuildOptions = {}
): LayoutDocument {
  const builder = new LayoutBuilder(options);
  return builder.build(blocks);
}

export { assertLayoutGeometry, validateLayoutGeometry } from "@/lib/documents/layout/coordinates";
