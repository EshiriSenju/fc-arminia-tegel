import type { AdmissionApplication, Gender } from "@/lib/admissions/types";

export const ADMIDIO_CSV_HEADERS = [
  "LAST_NAME",
  "FIRST_NAME",
  "STREET",
  "POSTCODE",
  "CITY",
  "COUNTRY",
  "PHONE",
  "MOBILE",
  "BIRTHDAY",
  "GENDER",
  "EMAIL",
  "EINTRITTSDATUM",
  "ZAHLUNGSWEISE",
  "IBAN",
  "BIC",
  "BANK",
  "DEBTOR",
] as const;

export interface AdmidioContactRef {
  firstName: string;
  lastName: string;
  email?: string;
}

export interface ExportRow {
  applicationNumber: string;
  values: Record<(typeof ADMIDIO_CSV_HEADERS)[number], string>;
  errors: string[];
  duplicateOf?: string;
  teamRole?: string;
}

const GENDER_MAP: Record<Gender, string> = {
  m: "Male",
  w: "Female",
  d: "Diverse",
};

const PAYMENT_MAP: Record<string, string> = {
  monatlich: "Monatlich",
  halbjaehrlich: "Halbjährlich",
  jaehrlich: "Jährlich",
};

function toGermanDate(iso?: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
  const [year, month, day] = iso.split("-");
  return `${day}.${month}.${year}`;
}

function normalize(value?: string): string {
  return (value ?? "").trim().toLowerCase();
}

export function mapApplicationToAdmidio(app: AdmissionApplication): ExportRow {
  const street = [app.strasse, app.hausnummer].filter(Boolean).join(" ").trim();
  const values: ExportRow["values"] = {
    LAST_NAME: app.nachname?.trim() ?? "",
    FIRST_NAME: app.vorname?.trim() ?? "",
    STREET: street,
    POSTCODE: app.plz?.trim() ?? "",
    CITY: app.ort?.trim() ?? "",
    COUNTRY: "Germany",
    PHONE: app.telefon?.trim() ?? "",
    MOBILE: app.handy?.trim() ?? "",
    BIRTHDAY: toGermanDate(app.geburtsdatum),
    GENDER: app.geschlecht ? GENDER_MAP[app.geschlecht] : "",
    EMAIL: app.email?.trim() ?? "",
    EINTRITTSDATUM: toGermanDate(app.eintrittsdatum),
    ZAHLUNGSWEISE: app.zahlungsweise ? PAYMENT_MAP[app.zahlungsweise] ?? "" : "",
    IBAN: app.iban?.replace(/\s+/g, "") ?? "",
    BIC: app.bic?.trim() ?? "",
    BANK: app.geldinstitut?.trim() ?? "",
    DEBTOR: app.kontoinhaber?.trim() ?? "",
  };

  const errors: string[] = [];
  if (!values.LAST_NAME) errors.push("LAST_NAME fehlt");
  if (!values.FIRST_NAME) errors.push("FIRST_NAME fehlt");
  if (!values.BIRTHDAY) errors.push("BIRTHDAY fehlt oder ist ungültig");
  if (!values.EMAIL || !values.EMAIL.includes("@")) errors.push("EMAIL fehlt oder ist ungültig");
  if (values.POSTCODE && !/^\d{5}$/.test(values.POSTCODE)) errors.push("POSTCODE muss fünfstellig sein");

  return {
    applicationNumber: app.applicationNumber ?? app.id,
    values,
    errors,
    teamRole: app.mannschaft,
  };
}

export function detectDuplicates(
  rows: ExportRow[],
  existing: AdmidioContactRef[]
): ExportRow[] {
  return rows.map((row) => {
    const match = existing.find((contact) => {
      const sameName =
        normalize(contact.firstName) === normalize(row.values.FIRST_NAME) &&
        normalize(contact.lastName) === normalize(row.values.LAST_NAME);
      const sameEmail =
        Boolean(contact.email) &&
        Boolean(row.values.EMAIL) &&
        normalize(contact.email) === normalize(row.values.EMAIL);
      return sameName || sameEmail;
    });

    if (!match) return row;
    return {
      ...row,
      duplicateOf: `${match.firstName} ${match.lastName}${match.email ? ` <${match.email}>` : ""}`,
    };
  });
}

export function neutralizeSpreadsheetValue(value: string): string {
  if (/^[=+\-@]/.test(value)) {
    return `'${value}`;
  }
  return value;
}

export function toAdmidioCsv(rows: ExportRow[]): string {
  const escape = (value: string) => `"${neutralizeSpreadsheetValue(value).replace(/"/g, '""')}"`;
  const lines = [ADMIDIO_CSV_HEADERS.join(";")];
  for (const row of rows) {
    if (row.errors.length > 0 || row.duplicateOf) continue;
    lines.push(ADMIDIO_CSV_HEADERS.map((header) => escape(row.values[header])).join(";"));
  }
  return lines.join("\r\n") + "\r\n";
}
