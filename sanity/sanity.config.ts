import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { schemaTypes } from "./schemas";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "placeholder";
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";

export default defineConfig({
  name: "arminia-tegel",
  title: "F.C. Arminia Tegel 1977",
  projectId,
  dataset,
  basePath: "/studio",
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title("Inhalte")
          .items([
            S.listItem()
              .title("Seiteneinstellungen")
              .child(
                S.document()
                  .schemaType("siteSettings")
                  .documentId("siteSettings")
              ),
            S.divider(),
            S.documentTypeListItem("post").title("Aktuelles"),
            S.documentTypeListItem("event").title("Termine"),
            S.documentTypeListItem("team").title("Mannschaften"),
            S.documentTypeListItem("person").title("Personen"),
            S.documentTypeListItem("document").title("Dokumente"),
            S.divider(),
            S.documentTypeListItem("legalPage").title("Rechtliches"),
          ]),
    }),
    visionTool({ defaultApiVersion: "2024-01-01" }),
  ],
  schema: { types: schemaTypes },
});
