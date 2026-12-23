import { getMannschaftForBirthdate } from "@/lib/admissions/ageGroups";
import { isMinor } from "@/lib/admissions/application";
import type { AdmissionApplication } from "@/lib/admissions/types";
import type { DocumentBlock } from "@/lib/documents/content/types";

export function genderMark(active: boolean): string {
  return active ? "X" : "-";
}

export function paymentMark(active: boolean): string {
  return active ? "X" : "-";
}

export function resolveEintrittsformularBlocks(
  blocks: DocumentBlock[],
  app?: Partial<AdmissionApplication>
): DocumentBlock[] {
  if (!app) return blocks;

  const g = app.geschlecht;
  const mannschaft = app.mannschaft ?? getMannschaftForBirthdate(app.geburtsdatum);

  return [
    { type: "clubFormHeader", title: "Eintrittsformular F.C. Arminia Tegel 1977 e.V." },
    {
      type: "inlineField",
      label: "Name:",
      value: app.nachname,
      suffix: `m:${genderMark(g === "m")} d:${genderMark(g === "d")} w:${genderMark(g === "w")}`,
    },
    { type: "inlineField", label: "Vorname:", value: app.vorname, suffix: `geb.: ${app.geburtsort ?? ""}` },
    {
      type: "inlineField",
      label: "Straße:",
      value: `${app.strasse ?? ""} ${app.hausnummer ?? ""}`.trim(),
      suffix: `Staatsang.: ${app.staatsangehoerigkeit ?? ""}`,
    },
    { type: "formLine", label: "PLZ/Ort:", value: `${app.plz ?? ""} ${app.ort ?? ""}`.trim() },
    {
      type: "formRow",
      columns: [
        { label: "Telefon:", value: app.telefon },
        { label: "Handy:", value: app.handy },
      ],
    },
    { type: "formLine", label: "E-Mail:", value: app.email },
    { type: "paragraph", text: `Mannschaft ${mannschaft ?? "-"} | aktiv X | passiv -`, style: "choices" },
    ...(app.istVereinswechsel
      ? ([
          { type: "paragraph", text: "Bei Vereinswechsel — bisheriger Verein:", style: "bodyBold" as const },
          { type: "formLine", value: app.bisherigerVerein },
          { type: "formLine", label: "Vereinsnummer:", value: app.bisherigeVereinsnummer },
          { type: "formLine", label: "Austritt:", value: app.austrittDatum },
          { type: "formLine", label: "Letztes Spiel:", value: app.letztesSpielDatum },
        ] satisfies DocumentBlock[])
      : []),
    { type: "inlineField", label: "Ich erkläre meinen Eintritt zum", value: app.eintrittsdatum },
    {
      type: "inlineField",
      label: "Berlin, den",
      value: app.dsgvoUnterschriftDatum ?? app.eintrittsdatum,
    },
    {
      type: "signatureRow",
      left: "Unterschrift des Antragstellers",
      right: isMinor(app.geburtsdatum) ? "Unterschrift des Erziehungsberechtigten" : undefined,
      leftSignature: app.signatures?.spieler,
      rightSignature: isMinor(app.geburtsdatum) ? app.signatures?.eg_0 : undefined,
    },
  ];
}

export function resolveBeitragszahlungBlocks(app?: Partial<AdmissionApplication>): DocumentBlock[] {
  if (!app) {
    return [
      { type: "divider" },
      { type: "paragraph", text: "Die Beitragszahlung erfolgt laut Satzung durch Bankeinzug", style: "bodyBold" },
      { type: "subtitle", text: "Die Satzung und die Gebührenordnung sind auf der Homepage einsehbar" },
      { type: "title", text: "Beitragszahlung", style: "titleLg", align: "center" },
      {
        type: "formRow",
        columns: [{ label: "Name:____________________" }, { label: "Vorname:____________________" }],
      },
      { type: "paragraph", text: "monatlich: ____   ½ jährlich: ____   jährlich: ____", style: "body" },
      { type: "formLine", label: "Geldinstitut:" },
      { type: "formLine", label: "BIC:" },
      { type: "formLine", label: "IBAN:" },
      { type: "formLine", label: "Kontoinhaber:" },
      { type: "inlineField", label: "Ich erkläre meinen Eintritt zum" },
      { type: "inlineField", label: "Berlin, den" },
      { type: "signatureRow" },
    ];
  }

  const z = app.zahlungsweise;
  return [
    { type: "divider" },
    { type: "paragraph", text: "Die Beitragszahlung erfolgt laut Satzung durch Bankeinzug", style: "bodyBold" },
    { type: "subtitle", text: "Die Satzung und die Gebührenordnung sind auf der Homepage einsehbar" },
    { type: "title", text: "Beitragszahlung", style: "titleLg", align: "center" },
    {
      type: "formRow",
      columns: [
        { label: "Name:", value: app.nachname },
        { label: "Vorname:", value: app.vorname },
      ],
    },
    {
      type: "paragraph",
      text: `monatlich: ${paymentMark(z === "monatlich")}   ½ jährlich: ${paymentMark(z === "halbjaehrlich")}   jährlich: ${paymentMark(z === "jaehrlich")}`,
      style: "choices",
    },
    { type: "formLine", label: "Geldinstitut:", value: app.geldinstitut },
    { type: "formLine", label: "BIC:", value: app.bic },
    { type: "formLine", label: "IBAN:", value: app.iban },
    { type: "formLine", label: "Kontoinhaber:", value: app.kontoinhaber },
    { type: "inlineField", label: "Ich erkläre meinen Eintritt zum", value: app.eintrittsdatum },
    { type: "inlineField", label: "Berlin, den", value: app.dsgvoUnterschriftDatum ?? app.eintrittsdatum },
    {
      type: "signatureRow",
      left: "Unterschrift des Antragstellers",
      right: isMinor(app.geburtsdatum) ? "Unterschrift des Erziehungsberechtigten" : undefined,
      leftSignature: app.signatures?.spieler,
      rightSignature: isMinor(app.geburtsdatum) ? app.signatures?.eg_0 : undefined,
    },
  ];
}

export function resolveDatenschutzEinwilligungenBlocks(app?: Partial<AdmissionApplication>): DocumentBlock[] {
  const ortDatum = app ? [app.dsgvoOrt, app.dsgvoUnterschriftDatum].filter(Boolean).join(", ") : "";

  const base: DocumentBlock[] = [
    {
      type: "title",
      text: "Erklärung Mitglied zum Datenschutz:",
      style: "titleMd",
      underline: true,
      align: "center",
    },
    {
      type: "paragraph",
      text: "Einwilligung zur Erhebung, Speicherung, Veränderung und Übermittlung personenbezogener Daten nach der DSGV",
    },
    {
      type: "paragraph",
      text: "Die im Mitgliedsvertrag angegebenen personenbezogen Daten sowie die, deren Erhebung zur Durchführung des Vertrags im weiteren Verlauf erhoben werden, insbesondere Name, Anschrift und Telefonnummer, und die allein zum Zwecke der Durchführung des Vertragsverhältnisses erforderlich sind, werden auf der Grundlage der gesetzlichen Bestimmungen erhoben.",
    },
    { type: "paragraph", text: "(nicht Zutreffendes bitte streichen)", style: "bodyItalic" },
    {
      type: "checkboxLine",
      checked: !!app?.werbeeinwilligung,
      text: "Ich willige ein, dass der eingetragene Verein mir per E-Mail/Telefon/Fax/SMS/WhatsApp auch nach der Erledigung des Mitgliedsverhältnisses Werbung über ihren Verein und Informationen zusendet und mit mir in Kontakt treten kann.",
    },
    {
      type: "checkboxLine",
      checked: !!app?.newsletterSocialMedia,
      text: "Ich willige ebenfalls ein, dass ich im Newsletter und auf Sozialen Medien und somit für andere einsehbar mit der Angabe vom Geburtsdatum und weiteren persönlichen Daten genannt werden darf.",
    },
    {
      type: "paragraph",
      text: "Ich bin darüber informiert, dass ich gegenüber dem eingetragenen Verein jederzeit berechtigt bin, eine umfangreiche Auskunft zu meinen gespeicherten Daten zu verlangen.",
    },
    {
      type: "paragraph",
      text: "Ich bin darauf hingewiesen worden, dass ich gegenüber dem eingetragenen Verein jederzeit die Berichtigung, Löschung und Sperrung einzelner personenbezogener Daten verlangen kann. Ich wurde ferner darauf hingewiesen, dass ich jederzeit ohne Angaben von Gründen von meinem Widerspruchsrecht Gebrauch machen und die erteilte Einwilligungserklärung mit Wirkung für die Zukunft abändern oder komplett widerrufen kann.",
    },
    {
      type: "paragraph",
      text: "Ich bin darüber informiert worden, dass ich den Widerruf per Post, per E-Mail oder per Fax gegenüber dem eingetragenen Verein erklären kann und dass mir dabei keine anderen Kosten als die Porto- oder Übermittlungskosten entstehen.",
    },
    {
      type: "paragraph",
      text: "Einwilligung in die Weitergabe personenbezogener Daten an Landessportbund Berlin sowie weitere andere behördliche Institutionen zum Zwecke der Einwerbung von öffentlichen Fördermitteln",
      style: "bodyBold",
    },
    {
      type: "checkboxLine",
      checked: !!app?.landessportbundWeitergabe,
      text: "Ich bin damit einverstanden, dass der eingetragene Verein die über mich erhobenen Daten / meine persönlichen Daten, welche nur zwingend notwendig sind übermittelt werden. Notwendige Datenübermittlungen zum Zwecke der Organisation des Vereinsbetriebes und ggf. zum Zwecke der Einwerbung von öffentlichen Fördermitteln. Hierfür ist es erforderlich, dass persönliche Daten wie z.B. Anschrift, Geburtsdatum und Name, gespeichert und verarbeitet werden. Die Einwilligung umfasst die Bearbeitung durch das im Landessportbund Berlin sowie in anderen behördlichen Institutionen angestellte Personal.",
    },
    {
      type: "paragraph",
      text: "Diese Einwilligung ist freiwillig. Ich kann sie ohne Angabe von Gründen verweigern, ohne dass ich deswegen Nachteile zu befürchten habe. Ich kann diese Einwilligung zudem jederzeit mit Wirkung für die Zukunft widerrufen. Meinen Widerruf kann ich mittels Telefons, Fax, E-Mail gegenüber einer Person erklären, welche den eingetragenen Verein vertritt.",
    },
    {
      type: "paragraph",
      text: "Im Falle eines Widerrufs wird der Vertreter des eingetragenen Vereins die Daten nicht mehr übermitteln. Ich bin mir bewusst, dass die jeweilige Person als Vertreter des eingetragenen Vereins keinen Einfluss auf die Löschung von Kopien oder Vervielfältigungen durch Dritte hat.",
    },
    {
      type: "paragraph",
      text: "Einwilligung in die Verarbeitung personenbezogener Daten, Art. 7 DSGVO",
      style: "bodyBold",
    },
    {
      type: "checkboxLine",
      checked: !!app?.fotoVeroeffentlichung,
      text: "Ich erkläre mich darüber hinaus damit einverstanden, dass der eingetragene Verein die über mich erhobenen Daten in Form von meiner Person angefertigten Fotos auf der Vereinswebsite oder zu Social Media Zwecken veröffentlichen darf. Hierfür ist es erforderlich, dass meine Bilddaten auf den Servern von entsprechenden Hosting-Provider gespeichert werden.",
    },
    {
      type: "paragraph",
      text: "Falls und soweit aus dem angefertigten Fotos Rückschlüsse auf meine ethnische Herkunft, Religion oder Gesundheit geschlossen werden können, so bezieht sich mein Einverständnis ausdrücklich auch auf diese Umstände. Ich bin mir bewusst, dass die Fotos im Internet weltweit zugänglich sind. Diese Fotos können durch Dritte problemlos kopiert und weiterverarbeitet werden, ohne dass ich hiervon zwingend Kenntnis erhalte.",
    },
    {
      type: "paragraph",
      text: "Diese Einwilligung ist freiwillig. Ich kann sie ohne Angabe von Gründen verweigern, ohne dass ich deswegen Nachteile zu befürchten habe. Ich kann diese Einwilligung zudem jederzeit mit Wirkung für die Zukunft widerrufen. Meinen Widerruf kann ich mittels Telefon, Fax oder E-Mail gegenüber einer Person erklären, welche den eingetragenen Verein vertritt.",
    },
    {
      type: "paragraph",
      text: "Im Falle eines Widerrufs wird die vertretende Person das Foto unverzüglich aus dem Internetangebot entfernen lassen. Ich bin mir aber bewusst, dass die jeweilige Person keinen Einfluss auf die Löschung von Kopien oder Vervielfältigungen durch Dritte hat.",
    },
    {
      type: "paragraph",
      text: "Einwilligung in die Einschränkung des Fernmeldegeheimnisses",
      style: "bodyBold",
    },
    {
      type: "paragraph",
      text: "Mir ist bewusst, dass die private Nutzung des Internets und im Vereinsheim nur unter den folgenden Bedingungen erlaubt ist:",
    },
    {
      type: "bulletList",
      items: [
        "Die Privatnutzung erfolgt nur in geringem Umfang und beeinträchtigt nicht die Arbeitsleistung.",
        "Der Verein darf den Internet-Datenverkehr vollumfänglich und ohne Einschränkung auch hinsichtlich der Inhalte kontrollieren.",
      ],
    },
    {
      type: "paragraph",
      text: "Mit ist weiter bekannt, dass mir bei Ablehnung dieser Kontrollrechte durch den Verein eine private Nutzung dieser Dienste vollständig untersagt ist. Ich bin darüber aufgeklärt worden, dass ein rückwirkender Widerruf dieser Einwilligung für Daten aus der Vergangenheit aufgrund der gesetzlichen Archivierungspflichten nicht möglich ist und dass ein Widerruf deshalb die Kontrollrechte des Vereins für diese Daten nicht umfasst. Ich bin damit einverstanden, dass der eingetragene Verein diese Erlaubnis zur Privatnutzung jederzeit widerrufen kann.",
    },
    {
      type: "checkboxLine",
      checked: !!app?.dsgvoFernmeldegeheimnis,
      text: "Ich bin mit der Einschränkung des Fernmeldegeheimnisses gemäß den Vereinshinweisen einverstanden.",
    },
    {
      type: "paragraph",
      text: "Ich versichere, dass die vorstehenden Angaben der Wahrheit entsprechen. Ich verpflichte mich, meinem Verein alle Änderungen unverzüglich mitzuteilen.",
      style: "bodyBold",
    },
    {
      type: "checkboxLine",
      checked: !!app?.dsgvoWahrheit,
      text: "Wahrheitsversicherung bestätigt.",
    },
    {
      type: "consentFooter",
      ortDatum,
      signatures: app
        ? {
            spieler: app.signatures?.spieler,
            eg: isMinor(app.geburtsdatum) ? app.signatures?.eg_0 : undefined,
          }
        : undefined,
      blank: !app,
    },
  ];

  return base;
}
