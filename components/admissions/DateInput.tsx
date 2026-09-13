"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import {
  extractDateDigits,
  formatDateInput,
  isoToDisplay,
  parseDateInput,
} from "@/lib/admissions/dateInput";

type DateInputProps = {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
  className?: string;
  id?: string;
  fieldKey?: string;
  placeholder?: string;
  min?: string;
  max?: string;
};

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden
    >
      <rect x="3" y="4.5" width="18" height="16" rx="1.5" />
      <path d="M3 9.5h18M8 3v3M16 3v3" strokeLinecap="round" />
    </svg>
  );
}

export function DateInput({
  label,
  value,
  onChange,
  error,
  required,
  className,
  id,
  fieldKey,
  placeholder = "TT.MM.JJJJ",
  min,
  max,
}: DateInputProps) {
  const pickerRef = useRef<HTMLInputElement>(null);
  const reactId = useId();
  const inputId = id || fieldKey || `date-${reactId}`;
  const pickerId = `${inputId}-picker`;

  const [text, setText] = useState(() => isoToDisplay(value));
  const [focused, setFocused] = useState(false);
  const [localError, setLocalError] = useState<string | undefined>();

  useEffect(() => {
    if (!focused) setText(isoToDisplay(value));
  }, [value, focused]);

  const displayError = error || localError;

  function commitText(raw: string) {
    const formatted = formatDateInput(raw);
    const parsed = parseDateInput(formatted);
    if (!extractDateDigits(formatted)) {
      setLocalError(undefined);
      onChange("");
      setText("");
      return;
    }
    if (parsed === null) {
      setLocalError("Ungültiges Datum. Bitte TT.MM.JJJJ eingeben.");
      setText(formatted);
      return;
    }
    setLocalError(undefined);
    onChange(parsed);
    setText(isoToDisplay(parsed));
  }

  function handleTextChange(raw: string) {
    const formatted = formatDateInput(raw);
    setText(formatted);
    if (localError) setLocalError(undefined);

    if (extractDateDigits(formatted).length === 8) {
      const parsed = parseDateInput(formatted);
      if (parsed) {
        onChange(parsed);
      }
    }
  }

  function openPicker() {
    const el = pickerRef.current;
    if (!el) return;
    if (typeof el.showPicker === "function") {
      el.showPicker();
    } else {
      el.focus();
      el.click();
    }
  }

  return (
    <div
      data-field-key={fieldKey}
      data-field-error={displayError ? "true" : undefined}
      className={cn(
        "space-y-2 scroll-mt-28",
        displayError && "rounded-sm ring-2 ring-red-400 ring-offset-2 p-0.5 -m-0.5",
        className
      )}
    >
      {label && (
        <label
          htmlFor={inputId}
          className={cn("text-label block", displayError ? "text-red-700" : "text-navy")}
        >
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}

      <div className="relative">
        <input
          id={inputId}
          type="text"
          inputMode="numeric"
          autoComplete="bday"
          placeholder={placeholder}
          maxLength={10}
          value={text}
          onChange={(e) => handleTextChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            commitText(text);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              commitText(text);
              (e.target as HTMLInputElement).blur();
            }
          }}
          required={required && !value}
          aria-invalid={!!displayError}
          aria-describedby={displayError ? `${inputId}-error` : undefined}
          className={cn(
            "w-full border border-black/10 bg-white py-3 pl-4 pr-12 text-navy placeholder:text-muted/50 transition-colors",
            "focus:border-club-blue focus:outline-none focus:ring-1 focus:ring-club-blue",
            displayError && "border-red-400 focus:border-red-400 focus:ring-red-400"
          )}
        />

        <input
          ref={pickerRef}
          id={pickerId}
          type="date"
          value={value}
          min={min}
          max={max}
          onChange={(e) => {
            const next = e.target.value;
            onChange(next);
            setText(isoToDisplay(next));
            setLocalError(undefined);
          }}
          className="sr-only"
          tabIndex={-1}
          aria-hidden
        />

        <button
          type="button"
          onClick={openPicker}
          aria-label="Datum im Kalender auswählen"
          className={cn(
            "absolute right-0 top-0 flex h-full w-11 items-center justify-center border-l border-black/10 text-club-blue transition-colors",
            "hover:bg-club-tint/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-club-blue"
          )}
        >
          <CalendarIcon className="h-5 w-5" />
        </button>
      </div>

      {displayError && (
        <p id={`${inputId}-error`} className="text-sm text-red-600">
          {displayError}
        </p>
      )}
    </div>
  );
}
