/** BFV Einverständniserklärung — Source: Eintrittsmappe p.17–19 */

import type { ConsentDefinition } from "@/lib/data/admission/declarations/dsgvo";

export const BFV_INFO_SECTIONS = [
  {
    title: "Hinweise zur Notwendigkeit des Fotos und der persönlichen Daten",
    text: "Ein Passfoto sowie personenbezogene Daten (Name, Geburtsdatum) sind zur Prüfung der Spielberechtigung im DFBnet-System erforderlich. Ohne diese Angaben kann keine Spielberechtigung erteilt werden.",
  },
  {
    title: "Nutzung des Fotos und der persönlichen Daten",
    text: "Das Spielerfoto kann von Heim- und Gastmannschaftsverantwortlichen, Schiedsrichtern, Spielklassenleitungen, Sportgerichten und DFBnet-Systemverantwortlichen eingesehen werden.",
  },
  {
    title: "Datenschutz",
    text: "Alle BFV- und DFB-Mitarbeiter mit Zugriff haben Datenschutzvereinbarungen unterzeichnet. Die Daten werden ausschließlich für verbandliche Zwecke verwendet.",
  },
  {
    title: "Verweildauer der Fotos und der persönlichen Daten",
    text: "Fotos werden als Referenz für Spielberichte gespeichert. Löschung/Sperrung erfolgt gemäß EU-Datenschutzrichtlinien (DSGVO).",
  },
  {
    title: "Nutzungsrecht des Fotos",
    text: "Der Inhaber der Bildrechte muss der Nutzung des Bildes zur Spielberechtigungsprüfung zustimmen. Bei Fotos von professionellen Fotografen oder aus dem Internet sind die Rechte zu prüfen.",
  },
];

export const BFV_CONSENTS: ConsentDefinition[] = [
  {
    id: "bfv-photo-mandatory",
    required: true,
    type: "yes_no",
    label:
      "Zur Durchführung der Spielberechtigungsprüfung erkläre ich (bzw. der gesetzliche Vertreter bei Minderjährigen), dass ich über alle erforderlichen Urheberrechte am Foto verfüge und der unbefristeten Speicherung und Verarbeitung des Fotos für den genannten Zweck zustimme.",
  },
  {
    id: "bfv-media-voluntary",
    required: false,
    type: "yes_no",
    label:
      "Freiwillige Zusatzoption: Ich willige ein, dass mein Foto und meine personenbezogenen Daten (Vor- und Nachname) vom Verein, Berliner Fußball-Verband e.V. und DFB-Medien in Print- und Online-Medien (Vereinswebsite, FUSSBALL.DE, Apps) für Mannschaftslisten, Spielberichte oder Liveticker verwendet werden dürfen. Diese Einwilligung ist freiwillig und jederzeit widerrufbar.",
  },
];

export const BFV_SPIELBERECHTIGUNG_TYPES = [
  { id: "erstausstellung", label: "Erstausstellung (Kopie Personalausweis erforderlich)" },
  { id: "wiedereintritt", label: "Wiedereintritt" },
  { id: "vereinswechsel", label: "Vereinswechsel (Spielerpass oder Verlustmeldung erforderlich)" },
  { id: "personendaten", label: "Personendatenänderung" },
  { id: "sonstiges", label: "Sonstiges" },
] as const;

export const BFV_CLUB_NUMBER = "66011";
