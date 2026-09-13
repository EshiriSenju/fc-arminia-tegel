import type { DocumentBlock, DocumentDefinition } from "@/lib/documents/content/types";
import { resolveEintrittsformularBlocks } from "@/lib/documents/layout/resolve";

const BLANK_BLOCKS: DocumentBlock[] = [
  { type: "clubFormHeader", title: "Eintrittsformular F.C. Arminia Tegel 1977 e.V." },
  { type: "inlineField", label: "Name:", suffix: "m:__ d:__ w:__" },
  { type: "inlineField", label: "Vorname:", suffix: "geb.:" },
  { type: "inlineField", label: "Straße:", suffix: "Staatsang.:" },
  { type: "formLine", label: "PLZ/Ort:" },
  {
    type: "formRow",
    columns: [{ label: "Telefon:" }, { label: "Handy:" }],
  },
  { type: "formLine", label: "E-Mail:" },
  { type: "paragraph", text: "Mannschaft________   aktiv________   passiv________", style: "body" },
  { type: "paragraph", text: "Bei Vereinswechsel bitte abgebenden Verein angeben:", style: "bodyBold" },
  { type: "formLine" },
  { type: "inlineField", label: "Ich erkläre meinen Eintritt zum" },
  { type: "inlineField", label: "Berlin, den" },
  { type: "signatureRow" },
];

export const eintrittsformularDefinition: DocumentDefinition = {
  id: "eintrittsformular",
  showCrest: true,
  getBlocks: (app) => (app ? resolveEintrittsformularBlocks(BLANK_BLOCKS, app) : BLANK_BLOCKS),
};
