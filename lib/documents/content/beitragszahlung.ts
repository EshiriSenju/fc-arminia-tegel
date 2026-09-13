import type { DocumentDefinition } from "@/lib/documents/content/types";
import { resolveBeitragszahlungBlocks } from "@/lib/documents/layout/resolve";

export const beitragszahlungDefinition: DocumentDefinition = {
  id: "beitragszahlung",
  showCrest: true,
  getBlocks: (app) => resolveBeitragszahlungBlocks(app),
};
