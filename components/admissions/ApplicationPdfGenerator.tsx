"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  buildClientApplicationPdf,
} from "@/lib/admissions/buildClientApplicationPdf";
import { applicationPdfFilename } from "@/lib/admissions/applicationPdfFilename";
import { downloadPdfBytes } from "@/lib/documents/generateDocument";
import type { AdmissionApplication } from "@/lib/admissions/types";

type Props = {
  applicationNumber: string;
  confirmationToken: string;
  onReady?: () => void;
  onEmailSent?: () => void;
  children: (state: {
    generating: boolean;
    ready: boolean;
    error: string | null;
    emailError: string | null;
    download: () => Promise<void>;
    retry: () => Promise<void>;
    recipientEmail?: string;
  }) => React.ReactNode;
};

async function storePdfOnServer(
  applicationNumber: string,
  confirmationToken: string,
  bytes: Uint8Array
): Promise<{ emailSent: boolean; emailError?: string; error?: string }> {
  let res: Response;
  try {
    res = await fetch("/api/admissions/confirmation/store-pdf", {
    method: "POST",
    headers: {
      "Content-Type": "application/pdf",
      "X-Application-Number": applicationNumber,
      "X-Confirmation-Token": confirmationToken,
    },
    body: bytes as BlobPart,
    });
  } catch {
    return {
      emailSent: false,
      error: "Die Verbindung wurde unterbrochen. Der Antrag wurde noch nicht bestätigt.",
    };
  }

  const result = (await res.json().catch(() => ({}))) as {
    emailSent?: boolean;
    emailError?: string;
    error?: string;
  };

  if (!res.ok) {
    return { emailSent: false, error: result.error ?? "PDF konnte nicht gespeichert werden." };
  }

  return {
    emailSent: !!result.emailSent,
    emailError: result.emailError,
  };
}

export function ApplicationPdfGenerator({
  applicationNumber,
  confirmationToken,
  onReady,
  onEmailSent,
  children,
}: Props) {
  const [app, setApp] = useState<AdmissionApplication | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [stored, setStored] = useState(false);

  const onReadyRef = useRef(onReady);
  const onEmailSentRef = useRef(onEmailSent);
  const generateStarted = useRef(false);

  useEffect(() => {
    onReadyRef.current = onReady;
    onEmailSentRef.current = onEmailSent;
  }, [onReady, onEmailSent]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch(
          `/api/admissions/confirmation/application?number=${encodeURIComponent(applicationNumber)}&token=${encodeURIComponent(confirmationToken)}`
        );
        if (!res.ok) {
          const data = (await res.json().catch(() => null)) as { error?: string } | null;
          throw new Error(data?.error ?? "Antrag konnte nicht geladen werden.");
        }
        const data = (await res.json()) as { application: AdmissionApplication };
        if (!cancelled) {
          setApp(data.application);
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : "Laden fehlgeschlagen.");
        }
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [applicationNumber, confirmationToken]);

  const generatePdf = useCallback(async () => {
    if (!app) return;
    setGenerating(true);
    setGenError(null);
    setEmailError(null);
    try {
      let result: Awaited<ReturnType<typeof storePdfOnServer>>;
      if (app.archivedAt) {
        // Already archived: the stored original is final and is never created a second time.
        result = { emailSent: !!app.confirmationEmailSent };
      } else {
        const bytes =
          pdfBytes ?? (await buildClientApplicationPdf(app, applicationNumber, confirmationToken));
        setPdfBytes(bytes);
        result = await storePdfOnServer(applicationNumber, confirmationToken, bytes);
        if (result.error) {
          await new Promise((r) => setTimeout(r, 800));
          result = await storePdfOnServer(applicationNumber, confirmationToken, bytes);
        }
      }
      if (result.error) {
        setGenError(result.error);
        return;
      }
      setStored(true);
      setEmailError(result.emailError ?? null);
      if (result.emailSent) onEmailSentRef.current?.();
      onReadyRef.current?.();
    } catch {
      setGenError("Die PDF-Datei konnte nicht erstellt werden. Der Antrag wurde noch nicht bestätigt.");
    } finally {
      setGenerating(false);
    }
  }, [app, applicationNumber, confirmationToken, pdfBytes]);

  useEffect(() => {
    if (!app || generateStarted.current) return;
    generateStarted.current = true;
    void generatePdf();
  }, [app, generatePdf]);

  /** Always delivers the stored file, so the applicant and the archive hold the identical original. */
  const download = useCallback(async () => {
    setGenError(null);
    try {
      const res = await fetch(
        `/api/admissions/confirmation/pdf?number=${encodeURIComponent(applicationNumber)}&token=${encodeURIComponent(confirmationToken)}`
      );
      if (!res.ok) throw new Error("unavailable");
      const filename = app
        ? applicationPdfFilename(app)
        : `Spieleraufnahme-${applicationNumber}.pdf`;
      downloadPdfBytes(new Uint8Array(await res.arrayBuffer()), filename);
    } catch {
      setGenError("Die PDF-Datei konnte nicht geladen werden. Bitte versuchen Sie es erneut.");
    }
  }, [app, applicationNumber, confirmationToken]);
  if (loadError) {
    return (
      <>
        {children({
          generating: false,
          ready: false,
          error: loadError,
          emailError: null,
          download: async () => {},
          retry: async () => window.location.reload(),
        })}
      </>
    );
  }

  return (
    <>
      {/* The callbacks read their refs when they are clicked, not while rendering. */}
      {/* eslint-disable-next-line react-hooks/refs */}
      {children({
        generating: generating || (!stored && !genError),
        ready: stored,
        error: genError,
        emailError,
        download,
        retry: generatePdf,
        recipientEmail: app?.email,
      })}
    </>
  );
}
