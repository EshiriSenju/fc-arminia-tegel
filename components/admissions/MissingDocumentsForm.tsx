"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";

type Item = { key: string; label: string; received: boolean };

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["application/pdf", "image/jpeg", "image/png"];

const MESSAGES: Record<string, string> = {
  invalid_token: "Dieser Link ist ungültig oder wurde durch einen neueren Link ersetzt.",
  expired: "Dieser Link ist abgelaufen. Bitte wenden Sie sich an die Geschäftsstelle.",
  closed: "Zu diesem Antrag werden derzeit keine Unterlagen angefordert.",
  already_received: "Diese Unterlage ist bereits eingegangen.",
  item_not_requested: "Diese Unterlage wurde nicht angefordert.",
  unsupported_type: "Bitte wählen Sie eine Datei im Format PDF, JPEG oder PNG.",
  invalid_file: "Die Datei ist beschädigt oder kein gültiges PDF, JPEG oder PNG.",
  file_too_large: "Die Datei ist zu groß (max. 5 MB).",
  rate_limited: "Zu viele Anfragen. Bitte versuchen Sie es in einigen Minuten erneut.",
};

const FALLBACK = "Die Verbindung ist derzeit gestört. Bitte versuchen Sie es später erneut.";

async function call(body: Record<string, unknown>) {
  let res: Response;
  try {
    res = await fetch("/api/admissions/missing-docs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error(FALLBACK);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(MESSAGES[data.error] ?? FALLBACK);
  return data;
}

export function MissingDocumentsForm({ token }: { token: string }) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [freeText, setFreeText] = useState<string | null>(null);
  const [closed, setClosed] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(
    token ? null : "Der Link ist unvollständig."
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    call({ action: "inspect", token })
      .then((data) => {
        if (cancelled) return;
        setItems(data.items ?? []);
        setFreeText(data.freeText ?? null);
        setClosed(Boolean(data.closed));
      })
      .catch((err: Error) => {
        if (!cancelled) setLinkError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  async function upload(itemKey: string, file: File) {
    setBusy(itemKey);
    setErrors((current) => ({ ...current, [itemKey]: "" }));
    try {
      if (!TYPES.includes(file.type)) throw new Error(MESSAGES.unsupported_type);
      if (file.size > MAX_BYTES) throw new Error(MESSAGES.file_too_large);
      const prepared = await call({
        action: "prepare",
        token,
        itemKey,
        mimeType: file.type,
        size: file.size,
      });
      const put = await fetch(prepared.signedUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type, "x-upsert": "true" },
        body: file,
      }).catch(() => null);
      if (!put?.ok) throw new Error("Die Datei konnte nicht gespeichert werden. Bitte versuchen Sie es erneut.");
      await call({ action: "complete", token, itemKey, path: prepared.path, filename: file.name });
      setItems((current) =>
        (current ?? []).map((item) => (item.key === itemKey ? { ...item, received: true } : item))
      );
    } catch (err) {
      setErrors((current) => ({
        ...current,
        [itemKey]: err instanceof Error ? err.message : FALLBACK,
      }));
    } finally {
      setBusy(null);
    }
  }

  const complete = !!items?.length && items.every((item) => item.received);

  return (
    <div className="space-y-5">
      {linkError ? (
        <p className="text-sm text-red-700" role="alert">
          {linkError}
        </p>
      ) : !items ? (
        <p className="text-sm text-muted" role="status">
          Wird geladen…
        </p>
      ) : (
        <>
          {freeText && <p className="text-navy whitespace-pre-line">{freeText}</p>}
          {complete && (
            <p
              className="rounded-sm border border-emerald-200 border-l-4 border-l-emerald-600 bg-emerald-50 p-4 text-sm text-emerald-900"
              role="status"
            >
              Vielen Dank. Alle angeforderten Unterlagen sind eingegangen und werden vom Verein geprüft.
            </p>
          )}
          {!complete && closed && (
            <p className="text-sm text-navy" role="status">
              {MESSAGES.closed}
            </p>
          )}
          {items.map((item) => (
            <div key={item.key} className="card-light p-4 space-y-2">
              <label className="block font-semibold text-navy" htmlFor={`upload-${item.key}`}>
                {item.label}
              </label>
              {item.received ? (
                <p className="text-sm text-emerald-800">Eingegangen</p>
              ) : closed ? (
                <p className="text-sm text-muted">Nicht mehr erforderlich</p>
              ) : (
                <>
                  <input
                    id={`upload-${item.key}`}
                    type="file"
                    accept={TYPES.join(",")}
                    disabled={busy !== null}
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      event.target.value = "";
                      if (file) void upload(item.key, file);
                    }}
                  />
                  <p className="text-xs text-muted">
                    {busy === item.key ? "Wird hochgeladen…" : "PDF, JPEG oder PNG, max. 5 MB"}
                  </p>
                </>
              )}
              {errors[item.key] && (
                <p className="text-sm text-red-700" role="alert">
                  {errors[item.key]}
                </p>
              )}
            </div>
          ))}
        </>
      )}
      <Button type="button" variant="ghost" href="/">
        Zur Startseite
      </Button>
    </div>
  );
}
