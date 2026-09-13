import type { DocumentBlock, DocumentDefinition } from "@/lib/documents/content/types";

const BLOCKS: DocumentBlock[] = [
  { type: "letterhead" },
  { type: "title", text: "BEITRAGSORDNUNG", style: "titleSm", align: "center" },
  { type: "subtitle", text: "Gültig ab: 07.08.2026 (Neufassung per Vorstandsbeschluss)" },
  { type: "paragraph", text: "§ 1 Grundlage", style: "beitragHeading" },
  {
    type: "paragraph",
    text: "Die Beitragsordnung wurde entsprechend § 6 Absatz 3 der Vereinssatzung vom Vorstand des F.C. Arminia Tegel 1977 e.V. beschlossen. Sie regelt die Höhe, Fälligkeit und Zahlungsmodalitäten aller Beiträge und Gebühren des Vereins.",
  },
  { type: "paragraph", text: "§ 2 Art der Mitgliedsbeiträge", style: "beitragHeading" },
  {
    type: "paragraph",
    text: "Der Mitgliedsbeitrag dient dem Erwerb sowie der Aufrechterhaltung der Mitgliedschaft im Verein. Gemäß den gesetzlichen Bestimmungen des BGB sind Mitgliedsbeiträge Bringeschulden.",
  },
  { type: "paragraph", text: "§ 3 Fälligkeit der Beiträge", style: "beitragHeading" },
  { type: "paragraph", text: "Der Vereinsbeitrag wird je nach gewählter Zahlungsweise im Voraus wie folgt fällig:" },
  { type: "paragraph", text: "• Monatliche Zahlung: Bis zum 28. des jeweiligen Monats für den Folgemonat." },
  { type: "paragraph", text: "• Halbjährliche Zahlung: Bis zum 28. des Fälligkeitsmonats im Voraus für 6 Monate." },
  { type: "paragraph", text: "• Jährliche Zahlung: Bis zum 28. des Fälligkeitsmonats im Voraus für 12 Monate." },
  { type: "paragraph", text: "§ 4 Zahlungsarten", style: "beitragHeading" },
  {
    type: "paragraph",
    text: "Der Vereinsbeitrag wird grundsätzlich im SEPA-Lastschriftverfahren eingezogen. Bankbearbeitungsgebühren für fehlgeschlagene Lastschrifteinzüge trägt das jeweilige Mitglied.",
  },
  { type: "paragraph", text: "§ 5 Höhe der Mitgliedsbeiträge", style: "beitragHeading" },
  { type: "table", header: true, cols: ["Mitgliedskategorie", "Monatlich", "Halbjährlich", "Jährlich"] },
  { type: "table", cols: ["Erwachsene (ab 18)", "20,00 EUR", "120,00 EUR", "240,00 EUR"] },
  { type: "table", cols: ["Minderjährige (bis 18)", "15,00 EUR", "90,00 EUR", "180,00 EUR"] },
  {
    type: "paragraph",
    text: "Bis zur Vollendung des 18. Lebensjahres wird das Mitglied als minderjährig geführt. Ab dem Monat der Volljährigkeit wird der Beitrag für Erwachsene fällig.",
  },
  { type: "paragraph", text: "§ 6 Ermäßigungen und Vergünstigungen", style: "beitragHeading" },
  {
    type: "paragraph",
    text: "Vereinsmitglieder mit gültigem Ausbildungs- oder Studentenstatus erhalten nach Einreichung der Nachweise eine Ermäßigung. Bei halbjährlicher Vorauszahlung gewährt der Verein einen Nachlass von 10,00 EUR (Erwachsene) bzw. 5,00 EUR (Minderjährige). Bei jährlicher Vorauszahlung 20,00 EUR bzw. 15,00 EUR.",
  },
  { type: "paragraph", text: "§ 7 Beitragsbefreiung", style: "beitragHeading" },
  {
    type: "paragraph",
    text: "Je ein Trainer, Co-Trainer sowie Betreuer einer Mannschaft wird beitragsfrei gestellt. Ehrenmitglieder sowie aktive Vereinsschiedsrichter sind von der Beitragszahlung befreit.",
  },
  { type: "paragraph", text: "§ 8 Aufnahmegebühren und Verzugskosten", style: "beitragHeading" },
  {
    type: "paragraph",
    text: "Bei Eintritt fällt eine einmalige Aufnahmegebühr in Höhe von 40,00 EUR an. Bei Zahlungsverzug von mehr als 3 Monaten werden Verzugsgebühren in Höhe von 30,00 EUR erhoben. Für jede Lastschriftrückbuchung werden 10,00 EUR berechnet.",
  },
  { type: "paragraph", text: "§ 9 Mitgliederverwaltung & Datenschutz", style: "beitragHeading" },
  {
    type: "paragraph",
    text: "Die Mitgliederverwaltung erfolgt mittels elektronischer Datenverarbeitung gemäß DSGVO und BDSG.",
  },
  { type: "paragraph", text: "§ 10 Kündigung der Mitgliedschaft", style: "beitragHeading" },
  {
    type: "paragraph",
    text: "Die Kündigung muss schriftlich erfolgen. Die Kündigungsfrist beträgt 6 Wochen zum Monatsende (gemäß § 5 Abs. 6 der Satzung).",
  },
  { type: "paragraph", text: "Berlin, den 07.08.2026" },
  { type: "boardSignatures" },
];

export const beitragsordnungDefinition: DocumentDefinition = {
  id: "beitragsordnung",
  showCrest: false,
  footerLeft: "F.C. Arminia Tegel 1977 e.V. – Beitragsordnung 2026",
  getBlocks: () => BLOCKS,
};
