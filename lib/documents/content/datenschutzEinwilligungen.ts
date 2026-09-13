import type { DocumentDefinition } from "@/lib/documents/content/types";
import { resolveDatenschutzEinwilligungenBlocks } from "@/lib/documents/layout/resolve";

export const datenschutzEinwilligungenDefinition: DocumentDefinition = {
  id: "datenschutz-einwilligungen",
  showCrest: true,
  getBlocks: (app) => resolveDatenschutzEinwilligungenBlocks(app),
};
