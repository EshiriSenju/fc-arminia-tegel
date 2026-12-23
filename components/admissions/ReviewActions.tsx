"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

async function postJson(url: string, csrf: string, body: Record<string, unknown>) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-CSRF-Token": csrf },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Aktion fehlgeschlagen.");
  }
  return data;
}

function ErrorNote({ children }: { children: React.ReactNode }) {
  return (
    <p
      className="mt-3 rounded-sm border border-red-200 border-l-4 border-l-red-600 bg-red-50 p-3 text-sm text-red-800"
      role="alert"
    >
      {children}
    </p>
  );
}

const DANGER_BUTTON = "border-red-700/50 text-red-800 hover:border-red-700 hover:bg-red-50 hover:text-red-900";

/** Marks the mode that is currently switched on. */
const ACTIVE_MODE = "border-club-blue bg-club-tint shadow-[inset_0_-3px_0_var(--color-club-blue)]";

export function ReviewModeForm({ csrf, mode }: { csrf: string; mode: string }) {
  const [message, setMessage] = useState("");
  async function switchMode(processingMode: string) {
    try {
      await postJson("/api/admissions/review/mode", csrf, { processingMode });
      window.location.reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Moduswechsel fehlgeschlagen.");
    }
  }
  return (
    <div className="panel mt-6 p-5">
      <p className="text-lg text-navy">
        Aktueller Modus: <strong>{mode === "manual" ? "Manueller CSV-Import" : "Automatische Admidio-Aufnahme"}</strong>
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Button
          variant="ghost"
          className={cn(mode !== "manual" && ACTIVE_MODE)}
          type="button"
          onClick={() => switchMode("automatic")}
        >
          Automatischen Modus aktivieren
        </Button>
        <Button
          variant="ghost"
          className={cn(mode === "manual" && ACTIVE_MODE)}
          type="button"
          onClick={() => switchMode("manual")}
        >
          Manuellen CSV-Modus aktivieren
        </Button>
      </div>
      {message && <ErrorNote>{message}</ErrorNote>}
    </div>
  );
}

export function ReviewDecisionForm({
  csrf,
  id,
  teams,
  manualEnabled,
}: {
  csrf: string;
  id: string;
  teams: string[];
  manualEnabled: boolean;
}) {
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const action = String((event.nativeEvent as SubmitEvent).submitter?.getAttribute("value") || "");
    try {
      await postJson("/api/admissions/review/decide", csrf, {
        id,
        action,
        team: String(form.get("team") || ""),
        trainerConfirmed: form.get("trainerConfirmed") === "1",
        note: String(form.get("note") || ""),
      });
      window.location.reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Entscheidung fehlgeschlagen.");
    }
  }

  if (!manualEnabled) {
    return <p className="panel mt-6 border-l-4 border-l-club-blue p-4 text-navy">Manuelle Entscheidungen sind nur im CSV-Modus möglich.</p>;
  }

  return (
    <form onSubmit={onSubmit} className="card-light mt-6 space-y-5 p-5 md:p-6">
      <label className="block font-semibold text-navy">
        Tatsächliche Mannschaft
        <select className="field-control mt-1.5 max-w-md font-normal" name="team" defaultValue="">
          <option value="">Bitte Mannschaft wählen</option>
          {teams.map((team) => (
            <option key={team} value={team}>
              {team}
            </option>
          ))}
        </select>
      </label>
      <label className="choice-row items-center text-base text-navy">
        <input type="checkbox" name="trainerConfirmed" value="1" />
        Trainer hat den Spieler / die Spielerin angenommen
      </label>
      <textarea className="field-control min-h-28" name="note" placeholder="Interner Hinweis oder fehlende Angaben" />
      <div className="flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:flex-wrap">
        <Button variant="primary" name="action" value="approve" type="submit">
          Für Import freigeben
        </Button>
        <Button variant="ghost" className={DANGER_BUTTON} name="action" value="reject" type="submit">
          Ablehnen
        </Button>
        <Button variant="ghost" name="action" value="incomplete" type="submit">
          Weitere Angaben anfordern
        </Button>
      </div>
      {message && <ErrorNote>{message}</ErrorNote>}
    </form>
  );
}

export function ReviewExportForm({ csrf, ids }: { csrf: string; ids: string[] }) {
  const [message, setMessage] = useState("");
  async function onExport() {
    try {
      const response = await fetch("/api/admissions/review/export", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-CSRF-Token": csrf },
        body: JSON.stringify({ ids }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Export fehlgeschlagen.");
      }
      const blob = await response.blob();
      const batchId = response.headers.get("X-Export-Batch") || "export";
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `admidio-aufnahmen-${batchId}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      window.location.reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Export fehlgeschlagen.");
    }
  }
  if (!ids.length) return null;
  return (
    <div className="mt-4">
      <Button variant="primary" type="button" onClick={onExport}>
        Freigegebene Anträge als CSV exportieren
      </Button>
      {message && <ErrorNote>{message}</ErrorNote>}
    </div>
  );
}

export function ReviewConfirmForm({
  csrf,
  batchId,
  applicationId,
}: {
  csrf: string;
  batchId: string;
  applicationId: string;
}) {
  const [message, setMessage] = useState("");
  async function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await postJson("/api/admissions/review/confirm", csrf, {
        batchId,
        applicationId,
        importConfirmed: form.get("importConfirmed") === "1",
        assignmentsConfirmed: form.get("assignmentsConfirmed") === "1",
      });
      window.location.reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Bestätigung fehlgeschlagen.");
    }
  }
  async function fail() {
    try {
      await postJson("/api/admissions/review/fail", csrf, { batchId });
      window.location.reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Importfehler konnte nicht gespeichert werden.");
    }
  }
  return (
    <form onSubmit={confirm} className="card-light mt-6 space-y-5 p-5 md:p-6">
      <p>Ein Export allein bestätigt keinen erfolgreichen Import.</p>
      <label className="choice-row items-center text-base text-navy">
        <input type="checkbox" name="importConfirmed" value="1" />
        Import in Admidio war erfolgreich
      </label>
      <label className="choice-row items-center text-base text-navy">
        <input type="checkbox" name="assignmentsConfirmed" value="1" />
        Mannschaft, Beitrag und Erziehungsberechtigte wurden manuell zugeordnet
      </label>
      <div className="flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:flex-wrap">
        <Button variant="primary" type="submit">
          Import bestätigen und Aufnahme-E-Mail senden
        </Button>
        <Button variant="ghost" className={DANGER_BUTTON} type="button" onClick={fail}>
          Import fehlgeschlagen
        </Button>
      </div>
      {message && <ErrorNote>{message}</ErrorNote>}
    </form>
  );
}

export function ReviewRetryEmail({ csrf, id }: { csrf: string; id: string }) {
  const [message, setMessage] = useState("");
  async function retry() {
    try {
      await postJson("/api/admissions/review/decide", csrf, { id, action: "retry_email" });
      window.location.reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Erneuter Versand fehlgeschlagen.");
    }
  }
  return (
    <div className="mt-4">
      <Button variant="ghost" type="button" onClick={retry}>
        E-Mail erneut senden
      </Button>
      {message && <ErrorNote>{message}</ErrorNote>}
    </div>
  );
}
