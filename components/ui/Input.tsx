import { cn } from "@/lib/utils";

export function Input({
  className,
  label,
  error,
  id,
  fieldKey,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
  fieldKey?: string;
}) {
  const inputId = id || fieldKey || label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div
      data-field-key={fieldKey}
      data-field-error={error ? "true" : undefined}
      className={cn("space-y-2 scroll-mt-28", error && "rounded-sm ring-2 ring-red-400 ring-offset-2 p-0.5 -m-0.5")}
    >
      {label && (
        <label
          htmlFor={inputId}
          className={cn("text-label block", error ? "text-red-700" : "text-navy")}
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        aria-invalid={!!error}
        className={cn(
          "field-control",
          error && "border-red-600 focus:border-red-600",
          className
        )}
        {...props}
      />
      {error && <p className="text-sm text-red-700">{error}</p>}
    </div>
  );
}

export function Textarea({
  className,
  label,
  error,
  id,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
  error?: string;
}) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="space-y-2">
      {label && (
        <label htmlFor={inputId} className="text-label text-navy block">
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        className={cn(
          "field-control min-h-[140px] resize-y",
          error && "border-red-600",
          className
        )}
        {...props}
      />
      {error && <p className="text-sm text-red-700">{error}</p>}
    </div>
  );
}
