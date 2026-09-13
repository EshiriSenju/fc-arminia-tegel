"use client";

import { boardRoleFontSize, signatureBoxTopY } from "@/lib/documents/layout/signatureLayout";
import type { LayoutDocument, LayoutItem } from "@/lib/documents/layout/types";
import { A4 } from "@/lib/documents/theme/a4";
import { colors, spacing } from "@/lib/documents/theme/tokens";

type Props = {
  layout: LayoutDocument;
  scale?: number;
  className?: string;
};

function mm(value: number): string {
  return `${value}mm`;
}

function TextItem({ item }: { item: Extract<LayoutItem, { type: "text" }> }) {
  return (
    <>
      {item.lines.map((line, i) => (
        <div
          key={`${item.x}-${item.y}-${i}`}
          style={{
            position: "absolute",
            left: mm(item.x),
            top: mm(item.y + i * item.lineHeight),
            width: mm(item.width),
            fontSize: `${item.fontSize}pt`,
            fontFamily: item.fontFamily === "helvetica" ? "Helvetica, Arial, sans-serif" : item.fontFamily,
            fontWeight: item.fontWeight ?? "normal",
            fontStyle: item.fontStyle ?? "normal",
            color: item.color,
            textAlign: item.align ?? "left",
            textDecoration: item.underline ? "underline" : "none",
            lineHeight: 1,
            whiteSpace: "pre",
            overflow: "hidden",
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
  const height = Math.abs(item.y2 - item.y1) || 0.2;
  return (
    <div
      style={{
        position: "absolute",
        left: mm(Math.min(item.x1, item.x2)),
        top: mm(Math.min(item.y1, item.y2)),
        width: mm(Math.abs(item.x2 - item.x1) || 0.2),
        height: mm(height),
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
        objectFit: "contain",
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
          border: `0.4mm solid ${item.checked ? colors.clubBlue : colors.navy}`,
          backgroundColor: item.checked ? colors.clubTint : colors.white,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "8pt",
          fontWeight: "bold",
          color: colors.clubBlue,
        }}
      >
        {item.checked ? "X" : ""}
      </div>
      {item.labelLines.map((line, i) => (
        <div
          key={`${item.labelX}-${i}`}
          style={{
            position: "absolute",
            left: mm(item.labelX),
            top: mm(item.labelY + i * item.lineHeight),
            width: mm(item.labelWidth),
            fontSize: `${item.fontSize}pt`,
            fontFamily: "Helvetica, Arial, sans-serif",
            color: item.color,
            lineHeight: 1,
            whiteSpace: "pre",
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
  const isBoardBlock = Boolean(item.roleLabel);
  const boxTop = signatureBoxTopY(item);
  const roleTop = boxTop + item.height + spacing.xs;

  return (
    <>
      <div
        style={{
          position: "absolute",
          left: mm(item.x),
          top: mm(boxTop),
          width: mm(item.width),
          height: mm(item.height),
          borderBottom: `0.3mm solid ${colors.clubBlue}`,
        }}
      >
        {isImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={entry!.value}
            alt=""
            style={{ maxHeight: "100%", maxWidth: "100%", objectFit: "contain" }}
          />
        ) : entry?.method === "getippt" && entry.value ? (
          <span
            style={{
              fontFamily: "AlexBrush, cursive",
              fontSize: "22pt",
              color: colors.navy,
            }}
          >
            {entry.value}
          </span>
        ) : null}
      </div>
      {isBoardBlock && item.roleLabel ? (
        <div
          style={{
            position: "absolute",
            left: mm(item.x),
            top: mm(roleTop),
            width: mm(item.width),
            fontSize: `${boardRoleFontSize}pt`,
            fontFamily: "Helvetica, Arial, sans-serif",
            color: colors.muted,
            textAlign: "left",
            lineHeight: 1,
          }}
        >
          {item.roleLabel}
        </div>
      ) : item.label ? (
        <div
          style={{
            position: "absolute",
            left: mm(item.x),
            top: mm(item.y + item.height + 1),
            width: mm(item.width),
            fontSize: "8pt",
            fontFamily: "Helvetica, Arial, sans-serif",
            color: colors.muted,
            textAlign: "center",
            lineHeight: 1,
          }}
        >
          {item.label}
        </div>
      ) : null}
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
  return (
    <div
      className="document-layout-page bg-white shadow-sm border border-neutral-200"
      style={{
        position: "relative",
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
        <div
          style={{
            position: "absolute",
            left: mm(14.1),
            bottom: mm(7.8),
            fontSize: "7pt",
            fontFamily: "Helvetica, Arial, sans-serif",
            color: colors.muted,
            maxWidth: mm(113),
          }}
        >
          {page.footerLeft}
        </div>
      )}
      {page.footerRight && (
        <div
          style={{
            position: "absolute",
            right: mm(14.1),
            bottom: mm(7.8),
            fontSize: "8pt",
            fontFamily: "Helvetica, Arial, sans-serif",
            color: colors.muted,
          }}
        >
          {page.footerRight}
        </div>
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
