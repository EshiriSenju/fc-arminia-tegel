import type { AdmissionApplication } from "@/lib/admissions/types";
import { beitragsordnungDefinition } from "@/lib/documents/content/beitragsordnung";
import { beitragszahlungDefinition } from "@/lib/documents/content/beitragszahlung";
import { checklisteDefinition } from "@/lib/documents/content/checkliste";
import { datenschutzArt13Definition } from "@/lib/documents/content/datenschutzArt13";
import { datenschutzEinwilligungenDefinition } from "@/lib/documents/content/datenschutzEinwilligungen";
import { eintrittsformularDefinition } from "@/lib/documents/content/eintrittsformular";
import { satzungDefinition } from "@/lib/documents/content/satzung";
import type { DocumentBuildContext, DocumentDefinition } from "@/lib/documents/content/types";
import { uploadsAnnexDefinition } from "@/lib/documents/content/uploadsAnnex";
import { vereinsregelnDefinition } from "@/lib/documents/content/vereinsregeln";
import { assertLayoutGeometry, buildDocumentLayout } from "@/lib/documents/layout/engine";
import type { LayoutDocument } from "@/lib/documents/layout/types";

export const DOCUMENT_REGISTRY: Record<string, DocumentDefinition> = {
  checkliste: checklisteDefinition,
  eintrittsformular: eintrittsformularDefinition,
  "datenschutz-art13": datenschutzArt13Definition,
  "datenschutz-einwilligungen": datenschutzEinwilligungenDefinition,
  satzung: satzungDefinition,
  beitragszahlung: beitragszahlungDefinition,
  beitragsordnung: beitragsordnungDefinition,
  vereinsregeln: vereinsregelnDefinition,
  "uploads-annex": uploadsAnnexDefinition,
};

export const STYLED_DOCUMENT_IDS = Object.keys(DOCUMENT_REGISTRY).filter(
  (id) => id !== "uploads-annex"
);

export function getDocumentDefinition(docId: string): DocumentDefinition {
  const def = DOCUMENT_REGISTRY[docId];
  if (!def) throw new Error(`Unbekanntes Dokument: ${docId}`);
  return def;
}

export function buildDocumentLayoutForId(
  docId: string,
  app?: Partial<AdmissionApplication>,
  context?: DocumentBuildContext
): LayoutDocument {
  const def = getDocumentDefinition(docId);
  const blocks = def.getBlocks(app, context);
  const layout = buildDocumentLayout(blocks, {
    showCrest: def.showCrest,
    footerLeft: def.footerLeft,
  });
  assertLayoutGeometry(layout, docId);
  return layout;
}

export function docIdFromExportRootId(rootId: string): string {
  return rootId.replace(/^doc-content-/, "");
}
