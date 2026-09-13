import type { AdmissionApplication } from "@/lib/admissions/types";

/** Client-safe — download filename for the application PDF bundle */
export function applicationPdfFilename(app: Pick<AdmissionApplication, "applicationNumber" | "id">): string {
  const num = app.applicationNumber ?? app.id.slice(0, 8);
  return `Spieleraufnahme-${num}.pdf`;
}
