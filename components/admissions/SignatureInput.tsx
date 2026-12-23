"use client";

import { useRef, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { SignatureEntry, SignatureMethod } from "@/lib/admissions/types";

type Props = {
  personLabel: string;
  signature?: SignatureEntry;
  onSave: (entry: SignatureEntry) => void;
  error?: string;
  fieldKey?: string;
};

export function SignatureInput({ personLabel, signature, onSave, error, fieldKey }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [editing, setEditing] = useState(!signature?.value);
  const [mode, setMode] = useState<SignatureMethod>("zeichnen");
  const [typed, setTyped] = useState("");
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !editing) return;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * 2;
    canvas.height = rect.height * 2;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.scale(2, 2);
      ctx.strokeStyle = "#1e3a5f";
      ctx.lineWidth = 2.5;
      ctx.lineCap = "round";
    }
  }, [editing, mode]);

  function getPos(e: React.MouseEvent | React.TouchEvent) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    if ("touches" in e) {
      const t = e.touches[0];
      return { x: t.clientX - rect.left, y: t.clientY - rect.top };
    }
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function startDraw(e: React.MouseEvent | React.TouchEvent) {
    e.preventDefault();
    drawing.current = true;
    const ctx = canvasRef.current?.getContext("2d");
    const pos = getPos(e);
    ctx?.beginPath();
    ctx?.moveTo(pos.x, pos.y);
  }

  function draw(e: React.MouseEvent | React.TouchEvent) {
    if (!drawing.current) return;
    e.preventDefault();
    const ctx = canvasRef.current?.getContext("2d");
    const pos = getPos(e);
    ctx?.lineTo(pos.x, pos.y);
    ctx?.stroke();
    setHasDrawn(true);
  }

  function endDraw() {
    drawing.current = false;
    if (hasDrawn) {
      saveDrawn();
    }
  }

  function saveDrawn() {
    const canvas = canvasRef.current;
    if (!canvas || !hasDrawn) return;
    setSaving(true);
    const dataUrl = canvas.toDataURL("image/png");
    onSave({ method: "zeichnen", value: dataUrl, date: new Date().toISOString() });
    setSaving(false);
    setHasDrawn(false);
    setEditing(false);
  }

  /** Leaving "Zeichnen" removes the canvas, so its drawing is gone as well. */
  function switchMode(next: SignatureMethod) {
    if (next === mode) return;
    setHasDrawn(false);
    setMode(next);
  }

  function saveTyped() {
    if (!typed.trim()) return;
    onSave({ method: "getippt", value: typed.trim(), date: new Date().toISOString() });
    setEditing(false);
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    setSaving(true);
    const reader = new FileReader();
    reader.onload = () => {
      onSave({
        method: "hochladen",
        value: reader.result as string,
        date: new Date().toISOString(),
      });
      setSaving(false);
      setEditing(false);
    };
    reader.readAsDataURL(file);
  }

  if (!editing && signature?.value) {
    return (
      <div className="rounded-sm border border-emerald-300 border-l-4 border-l-emerald-600 bg-emerald-50 p-4 space-y-2">
        <div className="flex justify-between items-start gap-3">
          <p className="text-sm font-semibold text-emerald-900">{personLabel}</p>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="font-display text-sm uppercase tracking-wide font-semibold text-club-blue underline-offset-4 hover:underline"
          >
            Ändern
          </button>
        </div>
        {signature.method === "getippt" ? (
          <p className="text-3xl sm:text-4xl text-navy font-signature leading-none py-1">
            {signature.value}
          </p>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={signature.value} alt="Unterschrift" className="max-h-24 bg-white border border-line" />
        )}
      </div>
    );
  }

  return (
    <div
      data-field-key={fieldKey}
      data-field-error={error ? "true" : undefined}
      className={cn(
        "card-light p-4 space-y-3 scroll-mt-28",
        error && "ring-2 ring-red-400 ring-offset-2"
      )}
    >
      <p className={cn("text-sm font-semibold", error ? "text-red-700" : "text-navy")}>
        {personLabel}
      </p>
      <div className="flex flex-wrap gap-2">
        {(["zeichnen", "hochladen", "getippt"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => switchMode(m)}
            className={`min-h-10 rounded-sm px-4 py-2 font-display text-sm uppercase tracking-wide font-semibold border transition-colors ${
              mode === m
                ? "bg-club-blue text-white border-club-blue"
                : "bg-white text-navy border-field hover:border-club-blue"
            }`}
          >
            {m === "zeichnen" ? "Zeichnen" : m === "hochladen" ? "Hochladen" : "Name tippen"}
          </button>
        ))}
      </div>

      {mode === "zeichnen" && (
        <>
          <canvas
            ref={canvasRef}
            className="w-full h-36 sm:h-40 rounded-sm border border-field bg-white touch-none cursor-crosshair"
            onMouseDown={startDraw}
            onMouseMove={draw}
            onMouseUp={endDraw}
            onMouseLeave={endDraw}
            onTouchStart={startDraw}
            onTouchMove={draw}
            onTouchEnd={endDraw}
          />
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              onClick={saveDrawn}
              disabled={!hasDrawn || saving}
            >
              Unterschrift speichern
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                const ctx = canvasRef.current?.getContext("2d");
                const c = canvasRef.current;
                if (ctx && c) ctx.clearRect(0, 0, c.width, c.height);
                setHasDrawn(false);
              }}
            >
              Löschen
            </Button>
          </div>
        </>
      )}

      {mode === "hochladen" && (
        <div className="space-y-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleUpload}
            disabled={saving}
            className="sr-only"
            tabIndex={-1}
            aria-hidden
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={saving}
            className={cn(
              "inline-flex items-center justify-center rounded-sm min-h-11 px-5 py-2.5 text-sm font-display font-semibold uppercase tracking-wide transition-colors",
              "bg-club-tint text-club-blue border border-club-blue/30 hover:bg-club-blue hover:text-white hover:border-club-blue",
              "disabled:opacity-50"
            )}
          >
            {saving ? "Wird hochgeladen…" : "Bild auswählen"}
          </button>
          <p className="text-xs text-muted">Unterschrift als JPEG oder PNG, max. 5 MB</p>
        </div>
      )}

      {mode === "getippt" && (
        <div className="space-y-2">
          <input
            type="text"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder="Vollständiger Name"
            className="field-control"
          />
          {typed && (
            <div className="border border-line bg-white px-4 py-3">
              <p className="text-3xl sm:text-4xl text-navy font-signature leading-none">
                {typed}
              </p>
            </div>
          )}
          <Button type="button" size="sm" onClick={saveTyped} disabled={!typed.trim()}>
            Unterschrift bestätigen
          </Button>
        </div>
      )}
      {error && <p className="text-sm text-red-700">{error}</p>}
    </div>
  );
}
