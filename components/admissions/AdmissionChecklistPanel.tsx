import {
  ADMISSION_BFV_DOCUMENTS_SENIOR,
  ADMISSION_BFV_DOCUMENTS_YOUTH,
  ADMISSION_CHECKLIST_INTRO,
  ADMISSION_FOREIGN_PLAYER_NOTE,
  ADMISSION_REQUIRED_FORMS,
  ADMISSION_SATZUNG_NOTE,
} from "@/lib/data/admission";

export function AdmissionChecklistPanel({ compact = false }: { compact?: boolean }) {
  return (
    <div className="card-light p-5 space-y-4">
      <div>
        <p className="text-label text-club-blue">Checkliste für die Anmeldung</p>
        {!compact && <p className="text-sm text-muted mt-1">{ADMISSION_CHECKLIST_INTRO}</p>}
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-navy">
          Formulare im Antrag
        </p>
        <ul className="list-disc pl-5 text-sm text-muted space-y-1">
          {ADMISSION_REQUIRED_FORMS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 text-sm">
        <div>
          <p className="text-xs font-semibold text-navy mb-1">Jugendbereich</p>
          <ul className="list-disc pl-4 text-muted space-y-0.5">
            {ADMISSION_BFV_DOCUMENTS_YOUTH.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold text-navy mb-1">Seniorenbereich</p>
          <ul className="list-disc pl-4 text-muted space-y-0.5">
            {ADMISSION_BFV_DOCUMENTS_SENIOR.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      <p className="text-xs text-muted border-l-2 border-amber-400 pl-3">{ADMISSION_FOREIGN_PLAYER_NOTE}</p>
      <p className="text-xs text-muted">{ADMISSION_SATZUNG_NOTE}</p>
    </div>
  );
}
