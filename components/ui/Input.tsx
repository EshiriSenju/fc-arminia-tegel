import { cn } from "@/lib/utils";

export function Input({
  className,
  label,
  error,
  id,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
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
      <input
        id={inputId}
        className={cn(
          "w-full border border-black/10 bg-white px-4 py-3 text-navy placeholder:text-muted/50 transition-colors focus:border-club-blue focus:outline-none focus:ring-1 focus:ring-club-blue",
          error && "border-red-400",
          className
        )}
        {...props}
      />
      {error && <p className="text-sm text-red-500">{error}</p>}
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
          "w-full min-h-[140px] resize-y border border-black/10 bg-white px-4 py-3 text-navy placeholder:text-muted/50 transition-colors focus:border-club-blue focus:outline-none focus:ring-1 focus:ring-club-blue",
          error && "border-red-400",
          className
        )}
        {...props}
      />
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}
