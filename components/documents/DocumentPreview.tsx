"use client";

import { useMemo } from "react";
import type { AdmissionApplication } from "@/lib/admissions/types";
import type { DocumentBuildContext } from "@/lib/documents/content/types";
import { buildDocumentLayout } from "@/lib/documents/generateDocument";
import { DocumentLayoutPreview } from "@/lib/documents/renderers/preview";

type Props = {
  docId: string;
  app?: Partial<AdmissionApplication>;
  context?: DocumentBuildContext;
  scale?: number;
  className?: string;
};

export function DocumentPreview({ docId, app, context, scale = 1, className }: Props) {
  const layout = useMemo(
    () => buildDocumentLayout(docId, app, { context }),
    [docId, app, context]
  );

  return <DocumentLayoutPreview layout={layout} scale={scale} className={className} />;
}
