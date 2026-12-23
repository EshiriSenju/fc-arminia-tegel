"use client";

import type { CSSProperties } from "react";
import {
  signatureCaptionLines,
  signatureCaptionTop,
  typedSignatureBaseline,
  typedSignatureFontSize,
} from "@/lib/documents/layout/signatureLayout";
import type { LayoutDocument, LayoutItem } from "@/lib/documents/layout/types";
import { A4, pageChrome, pageMargins, PT_MM } from "@/lib/documents/theme/a4";
import { colors, fonts, signature as sigTokens } from "@/lib/documents/theme/tokens";

type Props = {
  layout: LayoutDocument;
  scale?: number;
  className?: string;
};

function mm(value: number): string {
  return `${value}mm`;
}

/** Same fallback order as splitFontRuns() uses for the PDF. */
function fontStack(family: string): string {
  return [...new Set([family, fonts.text, fonts.symbols]), "sans-serif"].join(", ");
}

/** The PDF is drawn without kerning or ligatures, the preview has to match its widths. */
const lineStyle: CSSProperties = {
  position: "absolute",
  lineHeight: 1,
  whiteSpace: "pre",
  letterSpacing: "normal",
  fontKerning: "none",
  fontVariantLigatures: "none",
};

/** Top of a line box whose baseline sits at `baseline` (ascent 0.8 em). */
function topFromBaseline(baseline: number, fontSize: number): number {
  return baseline - fontSize * PT_MM * 0.8;
}

function TextItem({ item }: { item: Extract<LayoutItem, { type: "text" }> }) {
  return (
    <>
      {item.lines.map((line, i) => (
        <div
          key={`${item.x}-${item.y}-${i}`}
          style={{
            ...lineStyle,
            left: mm(item.x),
            top: mm(item.y + i * item.lineHeight),
            width: mm(item.width),
            fontSize: `${item.fontSize}pt`,
            fontFamily: fontStack(item.fontFamily),
            fontWeight: item.fontWeight ?? "normal",
            fontStyle: item.fontStyle ?? "normal",
            color: item.color,
            textAlign: item.align ?? "left",
            textDecoration: item.underline ? "underline" : "none",
          }}
        >
          {line}
        </div>
      ))}
    </>
  );
}

function RectItem({ item }: { item: Extract<LayoutItem, { type: "rect" }> }) {
  return (
    <div
      style={{
        position: "absolute",
        left: mm(item.x),
        top: mm(item.y),
        width: mm(item.width),
        height: mm(item.height),
        border: item.stroke ? `${item.lineWidth ?? 0.3}mm solid ${item.stroke}` : undefined,
        backgroundColor: item.fill ?? "transparent",
        borderRadius: item.borderRadius ? mm(item.borderRadius) : undefined,
        boxSizing: "border-box",
      }}
    />
  );
}

function LineItem({ item }: { item: Extract<LayoutItem, { type: "line" }> }) {
  const lineWidth = item.lineWidth ?? 0.2;
  return (
    <div
      style={{
        position: "absolute",
        left: mm(Math.min(item.x1, item.x2)),
        top: mm(Math.min(item.y1, item.y2) - lineWidth / 2),
        width: mm(Math.abs(item.x2 - item.x1)),
        height: mm(lineWidth),
        backgroundColor: item.stroke,
      }}
    />
  );
}

function ImageItem({ item }: { item: Extract<LayoutItem, { type: "image" }> }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={item.src}
      alt=""
      style={{
        position: "absolute",
        left: mm(item.x),
        top: mm(item.y),
        width: mm(item.width),
        height: mm(item.height),
        maxWidth: "none",
        objectFit: "contain",
        objectPosition: item.position === "top" ? "center top" : "center",
      }}
    />
  );
}

function CheckboxItem({ item }: { item: Extract<LayoutItem, { type: "checkbox" }> }) {
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: mm(item.x),
          top: mm(item.y),
          width: mm(item.size),
          height: mm(item.size),
          border: `0.35mm solid ${item.checked ? colors.clubBlue : colors.navy}`,
          backgroundColor: item.checked ? colors.clubBlue : colors.white,
          boxSizing: "border-box",
        }}
      />
      {item.checked && (
        <div
          style={{
            ...lineStyle,
            left: mm(item.x),
            top: mm(topFromBaseline(item.y + item.size / 2 + 1.16, 10)),
            width: mm(item.size),
            fontSize: "10pt",
            fontFamily: fontStack(fonts.text),
            fontWeight: "bold",
            color: colors.white,
            textAlign: "center",
          }}
        >
          X
        </div>
      )}
      {item.labelLines.map((line, i) => (
        <div
          key={`${item.labelX}-${i}`}
          style={{
            ...lineStyle,
            left: mm(item.labelX),
            top: mm(item.labelY + i * item.lineHeight),
            width: mm(item.labelWidth),
            fontSize: `${item.fontSize}pt`,
            fontFamily: fontStack(fonts.text),
            color: item.color,
          }}
        >
          {line}
        </div>
      ))}
    </>
  );
}

function SignatureItem({ item }: { item: Extract<LayoutItem, { type: "signature" }> }) {
  const entry = item.entry;
  const isImage =
    entry?.value &&
    (entry.method === "zeichnen" || entry.method === "hochladen") &&
    entry.value.startsWith("data:image");
  const typedSize = entry?.method === "getippt" && entry.value ? typedSignatureFontSize(entry.value, item.width) : 0;

  return (
    <>
      {isImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={entry!.value}
          alt=""
          style={{
            position: "absolute",
            left: mm(item.x),
            top: mm(item.y),
            width: mm(item.width),
            height: mm(item.height - 0.8),
            maxWidth: "none",
            objectFit: "contain",
            objectPosition: "left bottom",
          }}
        />
      ) : typedSize ? (
        <div
          style={{
            ...lineStyle,
            left: mm(item.x + 1),
            // Alex Brush: ascent 0.825 em, descent 0.425 em, centred in a line box of 1 em.
            top: mm(typedSignatureBaseline(item) - typedSize * PT_MM * 0.7),
            fontSize: `${typedSize}pt`,
            fontFamily: fontStack(fonts.signature),
            color: colors.navy,
          }}
        >
          {entry!.value}
        </div>
      ) : null}
      <div
        style={{
          position: "absolute",
          left: mm(item.x),
          top: mm(item.y + item.height - 0.15),
          width: mm(item.width),
          height: mm(0.3),
          backgroundColor: colors.navy,
        }}
      />
      {signatureCaptionLines(item).map((line, i) => (
        <div
          key={i}
          style={{
            ...lineStyle,
            left: mm(item.x),
            top: mm(signatureCaptionTop(item, i)),
            width: mm(item.width),
            fontSize: `${sigTokens.captionSize}pt`,
            fontFamily: fontStack(fonts.text),
            color: colors.muted,
          }}
        >
          {line}
        </div>
      ))}
    </>
  );
}

function LayoutItemView({ item }: { item: LayoutItem }) {
  switch (item.type) {
    case "text":
      return <TextItem item={item} />;
    case "rect":
      return <RectItem item={item} />;
    case "line":
      return <LineItem item={item} />;
    case "image":
      return <ImageItem item={item} />;
    case "checkbox":
      return <CheckboxItem item={item} />;
    case "signature":
      return <SignatureItem item={item} />;
    default:
      return null;
  }
}

function LayoutPageView({ page }: { page: LayoutDocument["pages"][number] }) {
  const footerStyle: CSSProperties = {
    ...lineStyle,
    top: mm(topFromBaseline(pageChrome.footerBaselineY, 8.5)),
    fontSize: "8.5pt",
    fontFamily: fontStack(fonts.text),
  };
  return (
    <div
      className="document-layout-page bg-white shadow-sm border border-line"
      style={{
        position: "relative",
        boxSizing: "content-box",
        width: mm(A4.width),
        height: mm(A4.height),
        overflow: "hidden",
        flexShrink: 0,
      }}
    >
      {page.items.map((item, i) => (
        <LayoutItemView key={`${page.pageNumber}-${i}`} item={item} />
      ))}
      {page.footerLeft && (
        <div style={{ ...footerStyle, left: mm(pageMargins.horizontal), color: colors.muted }}>{page.footerLeft}</div>
      )}
      {page.footerRight && (
        <div style={{ ...footerStyle, right: mm(pageMargins.horizontal), color: colors.navy }}>{page.footerRight}</div>
      )}
    </div>
  );
}

export function DocumentLayoutPreview({ layout, scale = 1, className }: Props) {
  return (
    <div
      className={className}
      style={{
        transform: scale !== 1 ? `scale(${scale})` : undefined,
        transformOrigin: "top left",
        width: scale !== 1 ? mm(A4.width * scale) : undefined,
      }}
    >
      <div className="flex flex-col gap-4">
        {layout.pages.map((page) => (
          <LayoutPageView key={page.pageNumber} page={page} />
        ))}
      </div>
    </div>
  );
}
