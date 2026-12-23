import QRCode from "qrcode";
import type { AdmissionApplication } from "@/lib/admissions/types";

/** Contains only the application number and the random archive reference. Neither grants access. */
export function confirmationQrPayload(app: AdmissionApplication): string {
  return [
    "F.C. Arminia Tegel — Spieleraufnahme",
    `Antragsnummer: ${app.applicationNumber}`,
    ...(app.qrReference ? [`ATQR:${app.qrReference}`] : []),
    "Referenz ohne personenbezogene Daten",
  ].join("\n");
}

export function confirmationQrPng(app: AdmissionApplication): Promise<Buffer> {
  return QRCode.toBuffer(confirmationQrPayload(app), {
    errorCorrectionLevel: "M",
    type: "png",
    margin: 2,
    width: 280,
  });
}
