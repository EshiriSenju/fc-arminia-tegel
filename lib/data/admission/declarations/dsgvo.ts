/** DSGVO / Datenschutz — Source: Eintrittsmappe p.3–4 */

export type ConsentDefinition = {
  id: string;
  label: string;
  required: boolean;
  type: "checkbox" | "yes_no";
  paragraphs?: string[];
};

export type DsgvoConsentId =
  | "dsgvo-marketing"
  | "dsgvo-newsletter-social"
  | "dsgvo-foerdermittel"
  | "dsgvo-fotos-web";

export type DsgvoTextSection = {
  title: string;
  paragraphs: string[];
};

export const DSGVO_ART13_TITLE =
  "Informationen zur Datenverarbeitung gemäß Art. 13 DSGVO zum Mitgliedsvertrag";

export const DSGVO_ART13_INTRO =
  "Im Rahmen des mit Ihnen begründeten Mitgliedsverhältnisses ist es aus verwaltungstechnischen sowie rechtlichen Gründen unerlässlich, auf Sie als Person bezogene Daten zu erheben, zu speichern und zu verarbeiten. Nachstehend informieren wir Sie gemäß Art. 13 DSGVO:";

export const DSGVO_RESPONSIBLE_BOX = {
  title: "Kontaktdaten des Verantwortlichen (Art. 13 Abs. 1 Buchst. a DSGVO)",
  lines: [
    "Unternehmen: F.C. Arminia Tegel 1977 e.V., Berliner Straße 71, 13507 Berlin",
    "Vertreten durch: den Vorstand, der Geschäftsführung und durch den Geschäftsstellenleiter",
  ],
};

export const DSGVO_DSB_BOX = {
  title: "Kontaktdaten des Datenschutzbeauftragten (Art. 13 Abs. 1 Buchst. b DSGVO)",
  lines: [
    "Name: geschaeftsstelle.arminia-tegel77@outlook.com, 030-948 76 460, 0151-677 98 145",
  ],
};

export const DSGVO_ART13_SECTIONS: DsgvoTextSection[] = [
  {
    title: "Zweck und Rechtsgrundlage der Datenverarbeitung (Art. 13 Abs. 1 Buchst. c DSGVO)",
    paragraphs: [
      "• Zweck der Datenverarbeitung\nAbschluss, Durchführung und Beendigung von Mitgliedsverhältnissen, welche alle mit dem Mitgliedsverhältnis in Verbindung stehende Meldungen und Bescheinigungen.",
      "• Rechtsgrundlage der Datenverarbeitung\nDie Rechtsgrundlage ergibt sich aus § 26 BDSG i. V. m. Art. 88 DSGVO und begründet sich aus der Rechtsbeziehung, die sich bei Zustandekommen des Mitgliedsverhältnisses aus dem Mitgliedsvertrag als solchem ergibt. Darüber hinaus ergeben sich Rechtsgrundlagen aus einer Reihe von gesetzlichen Vorschriften, die eine Erhebung, Verarbeitung und Speicherung Ihrer personenbezogenen Daten notwendig machen und begründen.",
    ],
  },
  {
    title: "Empfänger oder Kategorien von Empfängern (Art. 13 Abs. 1 Buchst. e DSGVO)",
    paragraphs: [
      "Ihre personenbezogenen Daten werden von uns nicht an Dritte weitergegeben, es sei denn, dies ist zur Erfüllung gesetzlicher Pflichten notwendig, darüber hinaus zur verwaltungstechnischen Umsetzung des Mitgliedsverhältnisses, wobei hier eine Weitergabe an Auftragsdatenverarbeiter (z. B. Rechenzentrum) bzw. Dienstleister für die Lohnabrechnung sowie zur besonderen Verschwiegenheit verpflichtete Personen wie beispielsweise Steuerberater, Wirtschaftsprüfer und Rechtsanwälte erfolgen kann.",
    ],
  },
  {
    title: "Dauer der Speicherung (Art. 13 Abs. 2 Buchst. a DSGVO)",
    paragraphs: [
      "Die Speicherung Ihrer Daten findet für die Dauer des Mitgliedsverhältnisses statt, darüber hinaus so lange bis feststeht, dass keine Rechtsfolgen mehr entstehen können, die einen Nachweis zu Darlegungs- und Beweisgründen für uns erforderlich machen.",
      "Durch Rechtsanhängigkeit und/oder Verjährungsfristen kann sich der Zeitraum auch über Jahre hinweg erstrecken.",
      "Darüber hinaus ergeben sich bei den Daten, die im Zusammenhang mit Mitgliedsverhältnissen erhoben werden, aus einer Reihe von gesetzlichen Vorschriften langjährige Aufbewahrungsfristen.",
    ],
  },
  {
    title:
      "Recht auf Auskunft, Berichtigung, Löschung, Widerruf und Datenübertragbarkeit (Art. 13 Abs. 2 Buchst. b und c DSGVO)",
    paragraphs: [
      "Ihnen steht das Recht auf Auskunft seitens des Verantwortlichen über die Sie betreffenden personenbezogenen Daten sowie auf Berichtigung, Löschung oder auf Einschränkung der Verarbeitung sowie ein Widerspruchsrecht gegen die Verarbeitung und das Recht auf Übertragbarkeit Ihrer personenbezogenen Daten zu.",
      "Sofern Sie uns Ihre Einwilligung zu der Verarbeitung der Sie betreffenden personenbezogenen Daten für einen oder mehrere bestimmte Zwecke gegeben haben, können Sie diese Einwilligung jederzeit widerrufen.",
      "Das Recht auf Widerruf Ihrer Einwilligung zur Datenverarbeitung berührt nicht die Rechtmäßigkeit der bis zu Ihrem Widerruf erfolgten Datenverarbeitung.",
      "Ihrem Recht auf Löschung der Daten wird dabei regelmäßig unser berechtigtes Interesse zur Geltendmachung, Ausübung oder Verteidigung von Rechtsansprüchen und/oder verpflichtende Vorschriften, wie beispielsweise die Abgabenordnung entgegenstehen, die eine Speicherung und Aufbewahrung von Daten notwendig macht (z. B. Buchhaltungspflicht, damit verbundene Aufbewahrungsfristen).",
    ],
  },
  {
    title: "Recht auf Beschwerde (Art. 13 Abs. 2 Buchst. d DSGVO)",
    paragraphs: [
      "Sie haben das Recht, sich bei einer Aufsichtsbehörde zu unserer Datenverarbeitung Ihrer personenbezogenen Daten zu beschweren, falls aus Ihrer Sicht eine Rechtsverletzung vorliegen sollte.",
    ],
  },
  {
    title:
      "Gesetzliche und/oder vertragliche Notwendigkeit zur Bereitstellung der Daten (Art. 13 Abs. 2 Buchst. e DSGVO)",
    paragraphs: [
      "Ohne die Bereitstellung Ihrer personenbezogenen Daten kann kein Mitgliedsverhältnis begründet und durchgeführt werden.",
      "Die Bereitstellung Ihrer personenbezogenen Daten ist daher sowohl für die Phase der Vertragsbegründung als auch der Vertragsdurchführung zwingende Voraussetzung.",
    ],
  },
  {
    title: "Allgemeine Hinweise",
    paragraphs: [
      "Wir behalten uns das Recht vor, diese Datenschutzerklärung mit Wirkung für die Zukunft zu verändern und anzupassen.",
    ],
  },
];

export const DSGVO_ART13_AGREEMENT =
  "Die Datenschutzerklärung und die sonstigen Hinweise wurden von mir gelesen und ich erkläre mich mit diesen einverstanden.";

export const DSGVO_MEMBER_TITLE = "Erklärung Mitglied zum Datenschutz:";

export const DSGVO_MEMBER_INTRO = [
  "Einwilligung zur Erhebung, Speicherung, Veränderung und Übermittlung personenbezogener Daten nach der DSGV",
  "Die im Mitgliedsvertrag angegebenen personenbezogen Daten sowie die, deren Erhebung zur Durchführung des Vertrags im weiteren Verlauf erhoben werden, insbesondere Name, Anschrift und Telefonnummer, und die allein zum Zwecke der Durchführung des Vertragsverhältnisses erforderlich sind, werden auf der Grundlage der gesetzlichen Bestimmungen erhoben.",
];

export const DSGVO_STRIKE_NOTE = "(nicht Zutreffendes bitte streichen)";

export const DSGVO_OPTIONAL_CONSENTS: { id: DsgvoConsentId; label: string }[] = [
  {
    id: "dsgvo-marketing",
    label:
      "Ich willige ein, dass der eingetragene Verein mir per E-Mail/Telefon/Fax/SMS/WhatsApp auch nach der Erledigung des Mitgliedsverhältnisses Werbung über ihren Verein und Informationen zusendet und mit mir in Kontakt treten kann.",
  },
  {
    id: "dsgvo-newsletter-social",
    label:
      "Ich willige ebenfalls ein, dass ich im Newsletter und auf Sozialen Medien und somit für andere einsehbar mit der Angabe vom Geburtsdatum und weiteren persönlichen Daten genannt werden darf.",
  },
];

export const DSGVO_RIGHTS_PARAGRAPHS = [
  "Ich bin darüber informiert, dass ich gegenüber dem eingetragenen Verein jederzeit berechtigt bin, eine umfangreiche Auskunft zu meinen gespeicherten Daten zu verlangen.",
  "Ich bin darauf hingewiesen worden, dass ich gegenüber dem eingetragenen Verein jederzeit die Berichtigung, Löschung und Sperrung einzelner personenbezogener Daten verlangen kann. Ich wurde ferner darauf hingewiesen, dass ich jederzeit ohne Angaben von Gründen von meinem Widerspruchsrecht Gebrauch machen und die erteilte Einwilligungserklärung mit Wirkung für die Zukunft abändern oder komplett widerrufen kann.",
  "Ich bin darüber informiert worden, dass ich den Widerruf per Post, per E-Mail oder per Fax gegenüber dem eingetragenen Verein erklären kann und dass mir dabei keine anderen Kosten als die Porto- oder Übermittlungskosten entstehen.",
];

export const DSGVO_FOERDERMITTEL = {
  title:
    "Einwilligung in die Weitergabe personenbezogener Daten an Landessportbund Berlin sowie weitere andere behördliche Institutionen zum Zwecke der Einwerbung von öffentlichen Fördermitteln",
  checkboxLabel:
    "Ich bin damit einverstanden, dass der eingetragene Verein die über mich erhobenen Daten / meine persönlichen Daten, welche nur zwingend notwendig sind übermittelt werden. Notwendige Datenübermittlungen zum Zwecke der Organisation des Vereinsbetriebes und ggf. zum Zwecke der Einwerbung von öffentlichen Fördermitteln. Hierfür ist es erforderlich, dass persönliche Daten wie z.B. Anschrift, Geburtsdatum und Name, gespeichert und verarbeitet werden. Die Einwilligung umfasst die Bearbeitung durch das im Landessportbund Berlin sowie in anderen behördlichen Institutionen angestellte Personal.",
  paragraphs: [
    "Diese Einwilligung ist freiwillig. Ich kann sie ohne Angabe von Gründen verweigern, ohne dass ich deswegen Nachteile zu befürchten habe. Ich kann diese Einwilligung zudem jederzeit mit Wirkung für die Zukunft widerrufen. Meinen Widerruf kann ich mittels Telefons, Fax, E-Mail gegenüber einer Person erklären, welche den eingetragenen Verein vertritt.",
    "Im Falle eines Widerrufs wird der Vertreter des eingetragenen Vereins die Daten nicht mehr übermitteln. Ich bin mir bewusst, dass die jeweilige Person als Vertreter des eingetragenen Vereins keinen Einfluss auf die Löschung von Kopien oder Vervielfältigungen durch Dritte hat.",
  ],
};

export const DSGVO_FOTOS = {
  title: "Einwilligung in die Verarbeitung personenbezogener Daten, Art. 7 DSGVO",
  checkboxLabel:
    "Ich erkläre mich darüber hinaus damit einverstanden, dass der eingetragene Verein die über mich erhobenen Daten in Form von meiner Person angefertigten Fotos auf der Vereinswebsite oder zu Social Media Zwecken veröffentlichen darf. Hierfür ist es erforderlich, dass meine Bilddaten auf den Servern von entsprechenden Hosting-Provider gespeichert werden.",
  paragraphs: [
    "Falls und soweit aus dem angefertigten Fotos Rückschlüsse auf meine ethnische Herkunft, Religion oder Gesundheit geschlossen werden können, so bezieht sich mein Einverständnis ausdrücklich auch auf diese Umstände. Ich bin mir bewusst, dass die Fotos im Internet weltweit zugänglich sind. Diese Fotos können durch Dritte problemlos kopiert und weiterverarbeitet werden, ohne dass ich hiervon zwingend Kenntnis erhalte.",
    "Diese Einwilligung ist freiwillig. Ich kann sie ohne Angabe von Gründen verweigern, ohne dass ich deswegen Nachteile zu befürchten habe. Ich kann diese Einwilligung zudem jederzeit mit Wirkung für die Zukunft widerrufen. Meinen Widerruf kann ich mittels Telefon, Fax oder E-Mail gegenüber einer Person erklären, welche den eingetragenen Verein vertritt.",
    "Im Falle eines Widerrufs wird die vertretende Person das Foto unverzüglich aus dem Internetangebot entfernen lassen. Ich bin mir aber bewusst, dass die jeweilige Person keinen Einfluss auf die Löschung von Kopien oder Vervielfältigungen durch Dritte hat.",
  ],
};

export const DSGVO_FERNMELDE = {
  title: "Einwilligung in die Einschränkung des Fernmeldegeheimnisses",
  intro:
    "Mir ist bewusst, dass die private Nutzung des Internets und im Vereinsheim nur unter den folgenden Bedingungen erlaubt ist:",
  bullets: [
    "Die Privatnutzung erfolgt nur in geringem Umfang und beeinträchtigt nicht die Arbeitsleistung.",
    "Der Verein darf den Internet-Datenverkehr vollumfänglich und ohne Einschränkung auch hinsichtlich der Inhalte kontrollieren.",
  ],
  closing:
    "Mit ist weiter bekannt, dass mir bei Ablehnung dieser Kontrollrechte durch den Verein eine private Nutzung dieser Dienste vollständig untersagt ist. Ich bin darüber aufgeklärt worden, dass ein rückwirkender Widerruf dieser Einwilligung für Daten aus der Vergangenheit aufgrund der gesetzlichen Archivierungspflichten nicht möglich ist und dass ein Widerruf deshalb die Kontrollrechte des Vereins für diese Daten nicht umfasst. Ich bin damit einverstanden, dass der eingetragene Verein diese Erlaubnis zur Privatnutzung jederzeit widerrufen kann.",
};

export const DSGVO_WAHRHEIT =
  "Ich versichere, dass die vorstehenden Angaben der Wahrheit entsprechen. Ich verpflichte mich, meinem Verein alle Änderungen unverzüglich mitzuteilen.";

/** @deprecated Use structured exports above */
export const DSGVO_RESPONSIBLE = {
  company: "F.C. Arminia Tegel 1977 e.V., Berliner Straße 71, 13507 Berlin",
  representedBy: "Vorstand, Geschäftsführung, Geschäftsstellenleiter",
  dsbContact: "geschaeftsstelle.Arminia-Tegel77@outlook.com, 030-948 76 460, 0151-677 98 145",
};

/** @deprecated Use DSGVO_ART13_SECTIONS */
export const DSGVO_INFORMATION_PARAGRAPHS = DSGVO_ART13_SECTIONS.flatMap((s) => s.paragraphs);
