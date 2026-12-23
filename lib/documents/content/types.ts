import type { AdmissionApplication, SignatureEntry } from "@/lib/admissions/types";

export type TextStyle = "body" | "bodyBold" | "bodyItalic" | "titleLg" | "titleMd" | "titleSm" | "subtitle" | "sectionBar" | "beitragHeading" | "formLabel" | "signatureLabel" | "choices";

export type DocumentBlock =
  | { type: "title"; text: string; style?: "titleLg" | "titleMd" | "titleSm"; underline?: boolean; align?: "left" | "center" }
  | { type: "subtitle"; text: string }
  | { type: "paragraph"; text: string; style?: TextStyle; keepWithNext?: boolean }
  | { type: "sectionBar"; text: string }
  | { type: "bulletList"; items: string[] }
  | { type: "spacer"; height: number }
  | { type: "pageBreak" }
  | { type: "crest"; centered?: boolean }
  | { type: "letterhead" }
  | { type: "formLine"; label?: string; value?: string }
  | { type: "inlineField"; label: string; value?: string; suffix?: string }
  | { type: "formRow"; columns: Array<{ label?: string; value?: string; suffix?: string; inline?: boolean }> }
  | { type: "checkboxLine"; checked?: boolean; text: string }
  | { type: "signatureRow"; left?: string; right?: string; leftSignature?: SignatureEntry; rightSignature?: SignatureEntry }
  | { type: "signatureBlock"; label: string; signature?: SignatureEntry }
  | { type: "contactBox"; title: string; lines: string[] }
  | { type: "sectionHeading"; text: string }
  | { type: "ruleCard"; text: string; icon?: string; variant?: "default" | "warning" }
  | { type: "table"; header?: boolean; cols: [string, string, string, string] }
  | { type: "boardSignatures" }
  | { type: "consentFooter"; ortDatum?: string; signatures?: { spieler?: SignatureEntry; eg?: SignatureEntry }; blank?: boolean }
  | { type: "borderBox"; children: DocumentBlock[] }
  | { type: "image"; src: string; width: number; height: number; centered?: boolean }
  | { type: "uploadPage"; title: string; filename: string; imageSrc: string }
  | { type: "footerNote"; text: string }
  | { type: "clubFormHeader"; title: string }
  | { type: "divider" };

export type DocumentDefinition = {
  id: string;
  showCrest?: boolean;
  footerLeft?: string;
  getBlocks: (app?: Partial<AdmissionApplication>, context?: DocumentBuildContext) => DocumentBlock[];
};

export type DocumentBuildContext = {
  uploadEntries?: Array<{ type: string; filename: string; imageSrc: string }>;
};
