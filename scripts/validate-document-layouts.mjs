import { pathToFileURL } from "url";

const docIds = [
  "checkliste",
  "eintrittsformular",
  "datenschutz-art13",
  "datenschutz-einwilligungen",
  "satzung",
  "beitragszahlung",
  "beitragsordnung",
  "vereinsregeln",
];

const { buildDocumentLayoutForId } = await import(
  pathToFileURL("lib/documents/registry.ts").href
);
const { validateLayoutGeometry } = await import(
  pathToFileURL("lib/documents/layout/coordinates.ts").href
);

const sampleApp = {
  vorname: "Max",
  nachname: "Mustermann",
  geburtsdatum: "2010-05-15",
  strasse: "Musterstraße 1",
  plz: "13507",
  ort: "Berlin",
  email: "max@example.com",
  telefon: "030 123456",
  erziehungsberechtigter: { vorname: "Erika", nachname: "Mustermann" },
  signatures: {},
  documents: [],
};

let totalIssues = 0;
for (const docId of docIds) {
  const layout = buildDocumentLayoutForId(docId, sampleApp);
  const issues = validateLayoutGeometry(layout, docId);
  console.log(`${docId}: ${layout.pages.length} pages, ${issues.length} geometry issues`);
  for (const issue of issues.slice(0, 5)) {
    console.log(`  p${issue.page} ${issue.itemType}: ${issue.message}`);
  }
  totalIssues += issues.length;
}
console.log(`\nTotal issues: ${totalIssues}`);
process.exit(totalIssues > 0 ? 1 : 0);
