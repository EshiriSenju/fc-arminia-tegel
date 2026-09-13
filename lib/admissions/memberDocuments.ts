import type { MemberVerificationDocId } from "@/lib/dokumentenpruefung/documents";

/** Member-keep documents — rendered from Dokumentenprüfung styled components, not static scans. */
export type MemberKeepDocument = {
  id: MemberVerificationDocId;
  verificationId: MemberVerificationDocId;
  title: string;
  description: string;
};

export const MEMBER_KEEP_DOCUMENTS: MemberKeepDocument[] = [
  {
    id: "satzung",
    verificationId: "satzung",
    title: "Satzung",
    description: "Vereinssatzung — bitte für den eigenen Unterlagenordner speichern.",
  },
  {
    id: "beitragsordnung",
    verificationId: "beitragsordnung",
    title: "Beitragsordnung 2026",
    description: "Gebühren und Zahlungsmodalitäten — bitte für den eigenen Unterlagenordner speichern.",
  },
  {
    id: "vereinsregeln",
    verificationId: "vereinsregeln",
    title: "Vereinsregeln",
    description: "Hinweise für Teammitglieder — bitte für den eigenen Unterlagenordner speichern.",
  },
];

export function getMemberKeepDocument(id: MemberKeepDocument["id"]): MemberKeepDocument {
  const doc = MEMBER_KEEP_DOCUMENTS.find((d) => d.id === id);
  if (!doc) throw new Error(`Unknown member document: ${id}`);
  return doc;
}
