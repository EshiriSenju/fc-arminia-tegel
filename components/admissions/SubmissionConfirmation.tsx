"use client";

import { useCallback, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ApplicationPdfGenerator } from "@/components/admissions/ApplicationPdfGenerator";
import { WarningBanner } from "@/components/admissions/WarningBanner";
import {
  ADMISSION_CONFIRMATION_NEXT_STEPS,
  ADMISSION_EMAIL_NOREPLY_NOTICE,
  maskEmail,
} from "@/lib/data/admission/confirmation";
import { ADMISSION_WARNING_PARAGRAPHS } from "@/lib/data/admission/warnings";
import { CLUB_CONTACT } from "@/lib/email/clubContact";

type Props = {
  applicationNumber: string;
  confirmationToken: string;
};

export function SubmissionConfirmation({
  applicationNumber,
  confirmationToken,
}: Props) {
  const [emailSent, setEmailSent] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendError, setResendError] = useState<string | null>(null);
  const [resendSuccess, setResendSuccess] = useState(false);
  const qrUrl = `/api/admissions/confirmation/qr?number=${encodeURIComponent(applicationNumber)}&token=${encodeURIComponent(confirmationToken)}`;
  const handleEmailSent = useCallback(() => setEmailSent(true), []);

  async function handleResendEmail() {
    setResending(true);
    setResendError(null);
    setResendSuccess(false);
    try {
      const res = await fetch("/api/admissions/confirmation/resend-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ number: applicationNumber, token: confirmationToken }),
      });
      const data = (await res.json()) as { error?: string; ok?: boolean };
      if (!res.ok) {
        throw new Error(data.error ?? "E-Mail konnte nicht gesendet werden.");
      }
      setEmailSent(true);
      setResendSuccess(true);
    } catch (err) {
      setResendError(err instanceof Error ? err.message : "E-Mail konnte nicht gesendet werden.");
    } finally {
      setResending(false);
    }
  }

  return (
    <ApplicationPdfGenerator
      applicationNumber={applicationNumber}
      confirmationToken={confirmationToken}
      onEmailSent={handleEmailSent}
    >
      {({ generating, ready, error, emailError, download, retry, recipientEmail }) => (
        <>
          <div className="text-center mb-8" aria-live="polite">
            <p className="text-label text-club-blue mb-2">Spieleraufnahme</p>
            <h1 className="font-display text-2xl md:text-3xl font-bold uppercase text-navy">
              {ready ? "Antrag eingereicht" : error ? "Antrag noch nicht gespeichert" : "Antrag wird gespeichert"}
            </h1>
            {ready && (
              <p className="text-sm text-muted mt-3 max-w-xl mx-auto">
                Ihr Antrag wurde zur sportlichen Prüfung weitergeleitet (Status: ausstehende
                Trainer-Freigabe).
              </p>
            )}
          </div>
        {!ready ? (
          <div className="card-light p-5 sm:p-8 space-y-5">
            <div className="rounded-sm border border-amber-200 border-l-4 border-l-amber-500 bg-amber-50 p-4 text-sm text-amber-950" role={error && !generating ? "alert" : "status"}>
              {error && !generating
                ? error
                : "Der Antrag wird gespeichert. Bitte warten Sie, bis die Bestätigung vollständig abgeschlossen ist, und schließen Sie diese Seite nicht."}
            </div>
            {error && !generating && (
              <>
                <p className="text-sm text-muted">
                  Ihre Eingaben bleiben erhalten. Ein erneuter Versuch erzeugt keinen doppelten Antrag.
                </p>
                <Button type="button" onClick={() => void retry()}>
                  Erneut speichern
                </Button>
              </>
            )}
          </div>
        ) : (
        <div className="card-light p-5 sm:p-8 space-y-8">          <div className="text-center space-y-3">
            <p className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-emerald-700 text-white text-2xl mx-auto">
              ✓
            </p>
            <p className="text-label text-muted">Ihre Antragsnummer</p>
            <p className="font-display text-3xl sm:text-4xl font-bold text-club-blue tracking-wide">
              {applicationNumber}
            </p>
            <p className="text-sm text-muted max-w-md mx-auto">
              Bitte notieren Sie diese Nummer und geben Sie sie Ihrer zuständigen Trainerin bzw.
              Ihrem zuständigen Trainer bekannt.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-8 rounded-sm border border-line p-5 sm:p-6 bg-cool-white">
            <div className="text-center space-y-2">
              <p className="text-label text-navy">
                QR-Code für Trainer/in
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrUrl}
                alt={`QR-Code Antrag ${applicationNumber}`}
                width={200}
                height={200}
                className="mx-auto border border-line bg-white p-2"
              />
              <p className="text-sm text-muted max-w-[220px]">
                Trainer/in kann die Nummer scannen oder ablesen.
              </p>
              <a
                href={qrUrl}
                download={`QR-${applicationNumber}.png`}
                className="inline-flex items-center justify-center rounded-sm min-h-11 px-5 py-2.5 text-sm font-display font-semibold uppercase tracking-wide bg-club-tint text-club-blue border border-club-blue/30 hover:bg-club-blue hover:text-white"
              >
                QR-Code speichern
              </a>
            </div>

            <div className="space-y-4 text-left max-w-sm">
              <div>
                <p className="text-sm font-semibold text-navy mb-2">Antrag als PDF speichern</p>
                <p className="text-sm text-muted mb-4">
                  Enthält alle Formulare, Satzung, Beitragsordnung, Vereinsregeln, BFV-Unterlagen
                  und Nachweise.
                </p>
                <Button
                  type="button"
                  onClick={() => void download()}
                >
                  PDF herunterladen
                </Button>
                {error && (
                  <p className="text-sm text-red-700 mt-2" role="alert">
                    {error}
                  </p>
                )}
              </div>

              {recipientEmail && (
                <div className="space-y-3">
                  {emailSent ? (
                    <p className="rounded-sm border border-emerald-200 border-l-4 border-l-emerald-600 bg-emerald-50 p-3 text-sm text-emerald-900">
                      Eine Bestätigung mit Antragsnummer und QR-Hinweis wurde an{" "}
                      <span className="font-semibold">{maskEmail(recipientEmail)}</span> gesendet
                      (No-Reply).
                    </p>
                  ) : (
                    <p className="rounded-sm border border-amber-200 border-l-4 border-l-amber-500 bg-amber-50 p-3 text-sm text-amber-950">
                      {emailError ??
                        "E-Mail-Versand ausstehend oder nicht konfiguriert. Sie können die Bestätigung erneut senden oder die PDF herunterladen."}
                    </p>
                  )}

                  {resendSuccess && (
                    <p className="rounded-sm border border-emerald-200 border-l-4 border-l-emerald-600 bg-emerald-50 p-3 text-sm text-emerald-900">
                      Bestätigungs-E-Mail wurde erneut an{" "}
                      <span className="font-semibold">{maskEmail(recipientEmail)}</span> gesendet.
                    </p>
                  )}

                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => void handleResendEmail()}
                    disabled={resending}
                  >
                    {resending ? "E-Mail wird gesendet…" : "Bestätigung erneut per E-Mail senden"}
                  </Button>
                  {resendError && (
                    <p className="text-sm text-red-700" role="alert">
                      {resendError}
                    </p>
                  )}
                  <p className="text-xs text-muted">{ADMISSION_EMAIL_NOREPLY_NOTICE}</p>
                </div>
              )}
            </div>
          </div>

          <section className="rounded-sm border border-line bg-white p-5 text-[0.9375rem] text-navy space-y-1">
            <p className="text-label text-club-blue mb-2">Kontakt Verein</p>
            <p>{CLUB_CONTACT.name}</p>
            <p>
              {CLUB_CONTACT.street}, {CLUB_CONTACT.postalCode} {CLUB_CONTACT.city}
            </p>
            <p>Tel.: {CLUB_CONTACT.phone}</p>
            <p>Mobil: {CLUB_CONTACT.mobile}</p>
            <p>
              E-Mail:{" "}
              <a href={`mailto:${CLUB_CONTACT.email}`} className="text-club-blue hover:underline">
                {CLUB_CONTACT.email}
              </a>
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-lg font-bold uppercase text-navy">Nächste Schritte</h2>
            <ol className="list-decimal pl-5 space-y-2 text-[0.9375rem] text-navy marker:font-bold marker:text-club-blue">
              {ADMISSION_CONFIRMATION_NEXT_STEPS.map((step) => (
                <li key={step} className="leading-relaxed">
                  {step}
                </li>
              ))}
            </ol>
          </section>

          <WarningBanner compact />

          <p className="text-xs text-muted">{ADMISSION_WARNING_PARAGRAPHS[0]}</p>

          <div className="flex flex-wrap gap-4 justify-center pt-6 border-t border-line">
            <Button href="/" variant="ghost">
              Zur Startseite
            </Button>
            <Button href="/mannschaften">Zu den Mannschaften</Button>
          </div>
        </div>
        )}
        </>
      )}
    </ApplicationPdfGenerator>
  );
}
