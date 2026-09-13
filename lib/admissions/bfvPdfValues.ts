import { resolveFieldValue } from "@/lib/admissions/bfvTemplates";
import type { AdmissionApplication, SignatureEntry } from "@/lib/admissions/types";

function signatureLabel(entry?: SignatureEntry): string {
  if (!entry?.value) return "";
  if (entry.method === "getippt") return entry.value;
  if (entry.method === "zeichnen" || entry.method === "hochladen") return "Digital unterschrieben";
  return entry.value;
}

function ortDatum(app: Partial<AdmissionApplication>): string {
  const ort = app.dsgvoOrt?.trim() || "Berlin";
  const datum = app.dsgvoUnterschriftDatum?.trim() || "";
  return datum ? `${ort}, ${datum}` : ort;
}

/** Field values for BFV Einverständniserklärung Foto-Upload PDF overlay */
export function buildBfvFotoPdfValues(app: Partial<AdmissionApplication>): Record<string, string> {
  const spielerDaten = [app.vorname, app.nachname, app.geburtsdatum].filter(Boolean).join(", ");
  const od = ortDatum(app);
  return {
    spielerDaten,
    anschrift: resolveFieldValue(app, "adresse"),
    fotoEinwilligung: app.bfvFotoNutzung ?? "",
    medienEinwilligung: app.bfvZusatzoption ?? "",
    vereinName: resolveFieldValue(app, "vereinName"),
    ortDatum1: od,
    ortDatum3: od,
    unterschriftSpieler1: signatureLabel(app.signatures?.spieler),
    unterschriftEG1: signatureLabel(app.signatures?.eg_0),
    unterschriftSpieler3: signatureLabel(app.signatures?.spieler),
    unterschriftEG3: signatureLabel(app.signatures?.eg_0),
  };
}

/** Field values for BFV Anmeldeformular PDF overlay */
export function buildBfvAnmeldePdfValues(app: Partial<AdmissionApplication>): Record<string, string> {
  return {
    unterschriftSpieler: signatureLabel(app.signatures?.spieler),
  };
}
