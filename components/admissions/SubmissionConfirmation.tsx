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
  emailSent: boolean;
  recipientEmail?: string;
};

export function SubmissionConfirmation({
  applicationNumber,
  confirmationToken,
  emailSent: emailSentInitial,
  recipientEmail,
}: Props) {
  const [emailSent, setEmailSent] = useState(emailSentInitial);
  const [resending, setResending] = useState(false);
  const [resendError, setResendError] = useState<string | null>(null);
  const [resendSuccess, setResendSuccess] = useState(false);
  const qrUrl = `/api/admissions/confirmation/qr?number=${encodeURIComponent(applicationNumber)}&token=${encodeURIComponent(confirmationToken)}`;
  const handleEmailSent = useCallback(() => setEmailSent(true), []);

  async function handleResendEmail(
    ready: boolean,
    retryStoreAndEmail: () => Promise<void>
  ) {
    if (!ready || !recipientEmail) return;
    setResending(true);
    setResendError(null);
    setResendSuccess(false);
    try {
      await retryStoreAndEmail();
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
      {({ generating, ready, error, emailError, download, retryStoreAndEmail }) => (
        <div className="card-light p-8 space-y-8">
          <div className="text-center space-y-3">
            <p className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 text-2xl mx-auto">
              ✓
            </p>
            <p className="text-label text-muted">Ihre Antragsnummer</p>
            <p className="font-display text-3xl font-bold text-club-blue tracking-wide">
              {applicationNumber}
            </p>
            <p className="text-sm text-muted max-w-md mx-auto">
              Bitte notieren Sie diese Nummer und geben Sie sie Ihrer zuständigen Trainerin bzw.
              Ihrem zuständigen Trainer bekannt.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-8 border border-line p-6 bg-white/80">
            <div className="text-center space-y-2">
              <p className="text-xs font-display uppercase tracking-wide text-muted">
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
              <p className="text-xs text-muted max-w-[220px]">
                Trainer/in kann die Nummer scannen oder ablesen.
              </p>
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
                  disabled={generating && !ready}
                >
                  {generating && !ready
                    ? "PDF wird erstellt…"
                    : ready
                      ? "PDF herunterladen"
                      : "PDF vorbereiten…"}
                </Button>
                {error && (
                  <p className="text-xs text-red-600 mt-2" role="alert">
                    {error}
                  </p>
                )}
                {generating && (
                  <p className="text-xs text-muted mt-2">
                    Das Antragspaket wird im Vereins-Design zusammengestellt — bitte kurz warten.
                  </p>
                )}
              </div>

              {recipientEmail && (
                <div className="space-y-3">
                  {emailSent ? (
                    <p className="text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 p-3">
                      Eine Bestätigung mit PDF-Anhang wurde an{" "}
                      <span className="font-semibold">{maskEmail(recipientEmail)}</span> gesendet
                      (No-Reply).
                    </p>
                  ) : ready ? (
                    <p className="text-sm text-amber-950 bg-amber-50 border border-amber-200 p-3">
                      {emailError ??
                        "E-Mail-Versand ausstehend oder nicht konfiguriert. Sie können die Bestätigung erneut senden oder die PDF herunterladen."}
                    </p>
                  ) : null}

                  {resendSuccess && (
                    <p className="text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 p-3">
                      Bestätigungs-E-Mail wurde erneut an{" "}
                      <span className="font-semibold">{maskEmail(recipientEmail)}</span> gesendet.
                    </p>
                  )}

                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => void handleResendEmail(ready, retryStoreAndEmail)}
                    disabled={!ready || resending || !recipientEmail}
                  >
                    {resending ? "E-Mail wird gesendet…" : "Bestätigung erneut per E-Mail senden"}
                  </Button>
                  {resendError && (
                    <p className="text-xs text-red-600" role="alert">
                      {resendError}
                    </p>
                  )}
                  <p className="text-xs text-muted">{ADMISSION_EMAIL_NOREPLY_NOTICE}</p>
                </div>
              )}
            </div>
          </div>

          <section className="border border-line bg-white/80 p-5 text-sm text-navy space-y-1">
            <p className="font-semibold text-club-blue mb-2">Kontakt Verein</p>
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
            <ol className="list-decimal pl-5 space-y-2 text-sm text-navy">
              {ADMISSION_CONFIRMATION_NEXT_STEPS.map((step) => (
                <li key={step} className="leading-relaxed">
                  {step}
                </li>
              ))}
            </ol>
          </section>

          <WarningBanner compact />

          <p className="text-xs text-muted">{ADMISSION_WARNING_PARAGRAPHS[0]}</p>

          <div className="flex flex-wrap gap-4 justify-center pt-2 border-t border-line">
            <Button href="/" variant="ghost">
              Zur Startseite
            </Button>
            <Button href="/mannschaften">Zu den Mannschaften</Button>
          </div>
        </div>
      )}
    </ApplicationPdfGenerator>
  );
}
