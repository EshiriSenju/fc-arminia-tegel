/** Styled documents included in the submitted application PDF bundle. */

export const APPLICATION_BUNDLE_STYLED_DOC_IDS = [
  "eintrittsformular",
  "datenschutz-art13",
  "datenschutz-einwilligungen",
  "satzung",
  "beitragszahlung",
  "beitragsordnung",
  "vereinsregeln",
] as const;

export type ApplicationBundleStyledDocId = (typeof APPLICATION_BUNDLE_STYLED_DOC_IDS)[number];

/** Matches DocumentSection export target ids: doc-content-{id} */
export function bundleDocumentRootId(docId: string): string {
  return `doc-content-${docId}`;
}

export const APPLICATION_BUNDLE_UPLOADS_ROOT_ID = "doc-content-uploads";

export const APPLICATION_BUNDLE_EXPORT_ROOT_ID = "application-bundle-export";
