import type { DocumentBlock, DocumentDefinition } from "@/lib/documents/content/types";

const BLOCKS: DocumentBlock[] = [
  {
    type: "title",
    text: "Informationen zur Datenverarbeitung gemäß Art. 13 DSGVO zum Mitgliedsvertrag",
    style: "titleMd",
    align: "center",
  },
  {
    type: "paragraph",
    text: "Im Rahmen des mit Ihnen begründeten Mitgliedsverhältnisses ist es aus verwaltungstechnischen sowie rechtlichen Gründen unerlässlich, auf Sie als Person bezogene Daten zu erheben, zu speichern und zu verarbeiten. Nachstehend informieren wir Sie gemäß Art. 13 DSGVO:",
  },
  {
    type: "contactBox",
    title: "Kontaktdaten des Verantwortlichen (Art. 13 Abs. 1 Buchst. a DSGVO)",
    lines: [
      "Unternehmen: F.C. Arminia Tegel 1977 e.V., Berliner Straße 71, 13507 Berlin",
      "Vertreten durch: den Vorstand, der Geschäftsführung und durch den Geschäftsstellenleiter",
    ],
  },
  {
    type: "contactBox",
    title: "Kontaktdaten des Datenschutzbeauftragten (Art. 13 Abs. 1 Buchst. b DSGVO)",
    lines: ["Name: geschaeftsstelle.arminia-tegel77@outlook.com, 030-948 76 460, 0151-677 98 145"],
  },
  {
    type: "sectionHeading",
    text: "Zweck und Rechtsgrundlage der Datenverarbeitung (Art. 13 Abs. 1 Buchst. c DSGVO)",
  },
  { type: "paragraph", text: "• Zweck der Datenverarbeitung", style: "bodyBold" },
  {
    type: "paragraph",
    text: "Abschluss, Durchführung und Beendigung von Mitgliedsverhältnissen, welche alle mit dem Mitgliedsverhältnis in Verbindung stehende Meldungen und Bescheinigungen.",
  },
  { type: "paragraph", text: "• Rechtsgrundlage der Datenverarbeitung", style: "bodyBold" },
  {
    type: "paragraph",
    text: "Die Rechtsgrundlage ergibt sich aus § 26 BDSG i. V. m. Art. 88 DSGVO und begründet sich aus der Rechtsbeziehung, die sich bei Zustandekommen des Mitgliedsverhältnisses aus dem Mitgliedsvertrag als solchem ergibt. Darüber hinaus ergeben sich Rechtsgrundlagen aus einer Reihe von gesetzlichen Vorschriften, die eine Erhebung, Verarbeitung und Speicherung Ihrer personenbezogenen Daten notwendig machen und begründen.",
  },
  {
    type: "sectionHeading",
    text: "Empfänger oder Kategorien von Empfängern (Art. 13 Abs. 1 Buchst. e DSGVO)",
  },
  {
    type: "paragraph",
    text: "Ihre personenbezogenen Daten werden von uns nicht an Dritte weitergegeben, es sei denn, dies ist zur Erfüllung gesetzlicher Pflichten notwendig, darüber hinaus zur verwaltungstechnischen Umsetzung des Mitgliedsverhältnisses, wobei hier eine Weitergabe an Auftragsdatenverarbeiter (z. B. Rechenzentrum) bzw. Dienstleister für die Lohnabrechnung sowie zur besonderen Verschwiegenheit verpflichtete Personen wie beispielsweise Steuerberater, Wirtschaftsprüfer und Rechtsanwälte erfolgen kann.",
  },
  { type: "sectionHeading", text: "Dauer der Speicherung (Art. 13 Abs. 2 Buchst. a DSGVO)" },
  {
    type: "paragraph",
    text: "Die Speicherung Ihrer Daten findet für die Dauer des Mitgliedsverhältnisses statt, darüber hinaus so lange bis feststeht, dass keine Rechtsfolgen mehr entstehen können, die einen Nachweis zu Darlegungs- und Beweisgründen für uns erforderlich machen.",
  },
  {
    type: "paragraph",
    text: "Durch Rechtsanhängigkeit und/oder Verjährungsfristen kann sich der Zeitraum auch über Jahre hinweg erstrecken.",
  },
  {
    type: "paragraph",
    text: "Darüber hinaus ergeben sich bei den Daten, die im Zusammenhang mit Mitgliedsverhältnissen erhoben werden, aus einer Reihe von gesetzlichen Vorschriften langjährige Aufbewahrungsfristen.",
  },
  {
    type: "sectionHeading",
    text: "Recht auf Auskunft, Berichtigung, Löschung, Widerruf und Datenübertragbarkeit (Art. 13 Abs. 2 Buchst. b und c DSGVO)",
  },
  {
    type: "paragraph",
    text: "Ihnen steht das Recht auf Auskunft seitens des Verantwortlichen über die Sie betreffenden personenbezogenen Daten sowie auf Berichtigung, Löschung oder auf Einschränkung der Verarbeitung sowie ein Widerspruchsrecht gegen die Verarbeitung und das Recht auf Übertragbarkeit Ihrer personenbezogenen Daten zu.",
  },
  {
    type: "paragraph",
    text: "Sofern Sie uns Ihre Einwilligung zu der Verarbeitung der Sie betreffenden personenbezogenen Daten für einen oder mehrere bestimmte Zwecke gegeben haben, können Sie diese Einwilligung jederzeit widerrufen.",
  },
  {
    type: "paragraph",
    text: "Das Recht auf Widerruf Ihrer Einwilligung zur Datenverarbeitung berührt nicht die Rechtmäßigkeit der bis zu Ihrem Widerruf erfolgten Datenverarbeitung.",
  },
  {
    type: "paragraph",
    text: "Ihrem Recht auf Löschung der Daten wird dabei regelmäßig unser berechtigtes Interesse zur Geltendmachung, Ausübung oder Verteidigung von Rechtsansprüchen und/oder verpflichtende Vorschriften, wie beispielsweise die Abgabenordnung entgegenstehen, die eine Speicherung und Aufbewahrung von Daten notwendig macht (z. B. Buchhaltungspflicht, damit verbundene Aufbewahrungsfristen).",
  },
  { type: "sectionHeading", text: "Recht auf Beschwerde (Art. 13 Abs. 2 Buchst. d DSGVO)" },
  {
    type: "paragraph",
    text: "Sie haben das Recht, sich bei einer Aufsichtsbehörde zu unserer Datenverarbeitung Ihrer personenbezogenen Daten zu beschweren, falls aus Ihrer Sicht eine Rechtsverletzung vorliegen sollte.",
  },
  {
    type: "sectionHeading",
    text: "Gesetzliche und/oder vertragliche Notwendigkeit zur Bereitstellung der Daten (Art. 13 Abs. 2 Buchst. e DSGVO)",
  },
  {
    type: "paragraph",
    text: "Ohne die Bereitstellung Ihrer personenbezogenen Daten kann kein Mitgliedsverhältnis begründet und durchgeführt werden.",
  },
  {
    type: "paragraph",
    text: "Die Bereitstellung Ihrer personenbezogenen Daten ist daher sowohl für die Phase der Vertragsbegründung als auch der Vertragsdurchführung zwingende Voraussetzung.",
  },
  { type: "sectionHeading", text: "Allgemeine Hinweise" },
  {
    type: "paragraph",
    text: "Wir behalten uns das Recht vor, diese Datenschutzerklärung mit Wirkung für die Zukunft zu verändern und anzupassen.",
  },
  {
    type: "paragraph",
    text: "Die Datenschutzerklärung und die sonstigen Hinweise wurden von mir gelesen und ich erkläre mich mit diesen einverstanden.",
  },
];

export const datenschutzArt13Definition: DocumentDefinition = {
  id: "datenschutz-art13",
  showCrest: true,
  getBlocks: () => BLOCKS,
};
