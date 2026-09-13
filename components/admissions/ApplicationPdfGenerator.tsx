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
    retryStoreAndEmail: () => Promise<void>;
  }) => React.ReactNode;
};

async function storePdfOnServer(
  applicationNumber: string,
  confirmationToken: string,
  bytes: Uint8Array
): Promise<{ emailSent: boolean; emailError?: string; error?: string }> {
  const res = await fetch("/api/admissions/confirmation/store-pdf", {
    method: "POST",
    headers: {
      "Content-Type": "application/pdf",
      "X-Application-Number": applicationNumber,
      "X-Confirmation-Token": confirmationToken,
    },
    body: bytes as BlobPart,
  });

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
    if (!app) throw new Error("Antrag nicht geladen.");
    setGenerating(true);
    setGenError(null);
    setEmailError(null);
    try {
      const bytes = await buildClientApplicationPdf(app, applicationNumber, confirmationToken);
      setPdfBytes(bytes);

      let storeResult = await storePdfOnServer(applicationNumber, confirmationToken, bytes);
      if (storeResult.error) {
        await new Promise((r) => setTimeout(r, 800));
        storeResult = await storePdfOnServer(applicationNumber, confirmationToken, bytes);
      }
      if (storeResult.error) {
        setGenError(storeResult.error);
      } else if (storeResult.emailError) {
        setEmailError(storeResult.emailError);
      }

      if (storeResult.emailSent) {
        onEmailSentRef.current?.();
      }

      if (!storeResult.error) {
        onReadyRef.current?.();
      }

      return bytes;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "PDF-Erstellung fehlgeschlagen.";
      setGenError(msg);
      throw err;
    } finally {
      setGenerating(false);
    }
  }, [app, applicationNumber, confirmationToken]);

  useEffect(() => {
    if (!app || pdfBytes || generateStarted.current) return;
    generateStarted.current = true;
    void generatePdf().catch(() => {
      generateStarted.current = false;
    });
  }, [app, pdfBytes, generatePdf]);

  const retryStoreAndEmail = useCallback(async () => {
    if (!pdfBytes) return;
    setEmailError(null);
    const storeResult = await storePdfOnServer(applicationNumber, confirmationToken, pdfBytes);
    if (storeResult.error) {
      setGenError(storeResult.error);
      return;
    }
    if (storeResult.emailError) {
      setEmailError(storeResult.emailError);
    }
    if (storeResult.emailSent) {
      onEmailSentRef.current?.();
    }
  }, [pdfBytes, applicationNumber, confirmationToken]);

  const download = useCallback(async () => {
    try {
      const bytes = pdfBytes ?? (await generatePdf());
      const filename = app
        ? applicationPdfFilename(app)
        : `Spieleraufnahme-${applicationNumber}.pdf`;
      downloadPdfBytes(bytes, filename);
    } catch {
      /* genError already set */
    }
  }, [pdfBytes, generatePdf, app, applicationNumber]);

  if (loadError) {
    return (
      <>
        {children({
          generating: false,
          ready: false,
          error: loadError,
          emailError: null,
          download: async () => {},
          retryStoreAndEmail: async () => {},
        })}
      </>
    );
  }

  return (
    <>
      {children({
        generating: generating || (!pdfBytes && !genError && !!app),
        ready: !!pdfBytes,
        error: genError,
        emailError,
        download,
        retryStoreAndEmail,
      })}
    </>
  );
}
