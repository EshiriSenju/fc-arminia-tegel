/** Source: Beitragsordnung 2026 — gültig ab 07.08.2026 (Neufassung per Vorstandsbeschluss) */

export const BEITRAGSORDNUNG_META = {
  title: "Beitragsordnung",
  club: "F.C. Arminia Tegel 1977 e.V.",
  validFrom: "07.08.2026",
  validFromLabel: "Gültig ab: 07.08.2026 (Neufassung per Vorstandsbeschluss)",
} as const;

export type BeitragFrequency = "monatlich" | "halbjaehrlich" | "jaehrlich";

export const BEITRAG_FREQUENCIES: { id: BeitragFrequency; label: string }[] = [
  { id: "monatlich", label: "Monatlich" },
  { id: "halbjaehrlich", label: "Halbjährlich" },
  { id: "jaehrlich", label: "Jährlich" },
];

export const BEITRAG_TABLE_COLUMNS: { id: BeitragFrequency; label: string }[] = [
  { id: "monatlich", label: "Monatlich" },
  { id: "halbjaehrlich", label: "Halbjährlich" },
  { id: "jaehrlich", label: "Jährlich" },
];

export const BEITRAG_TARIFE = {
  erwachsene: {
    label: "Erwachsene (ab vollendetem 18. Lebensjahr)",
    monatlich: 20.0,
    halbjaehrlich: 120.0,
    jaehrlich: 240.0,
  },
  minderjaehrige: {
    label: "Minderjährige (bis vollendetes 18. Lebensjahr)",
    monatlich: 15.0,
    halbjaehrlich: 90.0,
    jaehrlich: 180.0,
  },
} as const;

export const BEITRAG_AGE_TRANSITION_NOTE =
  "Bis zur Vollendung des 18. Lebensjahres wird das Mitglied als minderjährig geführt. Ab dem Monat der Volljährigkeit wird der Beitrag für Erwachsene fällig.";

export const BEITRAG_AUFNAHMEGEBUEHR = 40.0;

export const BEITRAG_RABATTE = {
  halbjaehrlich: { erwachsene: 10.0, minderjaehrige: 5.0 },
  jaehrlich: { erwachsene: 20.0, minderjaehrige: 15.0 },
} as const;

export const BEITRAG_RABATTE_INFO = [
  "Bei halbjährlicher Vorauszahlung gewährt der Verein einen Nachlass von 10,00 EUR (Erwachsene) bzw. 5,00 EUR (Minderjährige).",
  "Bei jährlicher Vorauszahlung gewährt der Verein einen Nachlass von 20,00 EUR (Erwachsene) bzw. 15,00 EUR (Minderjährige).",
] as const;

export const BEITRAG_DUE_DATES = [
  "Monatliche Zahlung: Bis zum 28. des jeweiligen Monats für den Folgemonat.",
  "Halbjährliche Zahlung: Bis zum 28. des Fälligkeitsmonats im Voraus für 6 Monate.",
  "Jährliche Zahlung: Bis zum 28. des Fälligkeitsmonats im Voraus für 12 Monate.",
] as const;

export const BEITRAG_NEW_MEMBER_NOTE =
  "Neu eingetretene Mitglieder zahlen den vollständigen Beitrag ab Beginn des aktuellen Beitrittsmonats bzw. im Voraus gemäß der vereinbarten Zahlungsweise.";

export const BEITRAG_PAYMENT_INFO = [
  "Der Vereinsbeitrag wird grundsätzlich im SEPA-Lastschriftverfahren eingezogen. Das Mitglied verpflichtet sich, dem Verein hierfür eine gültige Einzugsermächtigung zu erteilen.",
  "Bankbearbeitungsgebühren für fehlgeschlagene Lastschrifteinzüge (Lastschriftrückbuchungskosten) trägt das jeweilige Mitglied.",
  "Änderungen der Bankverbindung sind der Geschäftsstelle des Vereins unverzüglich schriftlich mitzuteilen.",
] as const;

export const BEITRAG_FEES_INFO = [
  "Einmalige Aufnahmegebühr: 40,00 EUR (fällig mit der ersten Beitragszahlung, § 8 Abs. 1).",
  "Rücklastschriften: Für jede unberechtigte oder durch fehlerhafte Angaben verursachte Lastschriftrückbuchung werden dem Mitglied 10,00 EUR Bearbeitungs- und Bankkosten berechnet (§ 8 Abs. 3).",
  "Zahlungsverzug: Besteht ein Zahlungsverzug von mehr als 3 Monaten nach Fälligkeit, werden Verzugsgebühren in Höhe von 30,00 EUR erhoben (§ 8 Abs. 2).",
] as const;

export const BEITRAG_LEGAL_COMPLIANCE_NOTE =
  "Abmeldegebühren, Mahngebühren sowie Gebühren für den Berliner Fußballverband wurden gemäß den Vorgaben der Senatsverwaltung für Inneres und Sport gestrichen und werden nicht mehr erhoben.";

export const BEITRAG_SEPA_MANDATE_INTRO =
  "Mit dem Ausfüllen der Bankdaten erteile ich dem F.C. Arminia Tegel 1977 e.V. eine Einzugsermächtigung für den Vereinsbeitrag gemäß der Beitragsordnung.";

export function formatEuro(amount: number): string {
  return `${amount.toFixed(2).replace(".", ",")} EUR`;
}
