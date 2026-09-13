import { cn } from "@/lib/utils";

type Props = {
  fieldKey: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
};

/** Marks a field region for validation highlighting and scroll-to-error */
export function FieldAnchor({ fieldKey, error, children, className }: Props) {
  return (
    <div
      data-field-key={fieldKey}
      data-field-error={error ? "true" : undefined}
      className={cn(
        "scroll-mt-28 rounded-sm transition-shadow",
        error && "ring-2 ring-red-400 ring-offset-2",
        className
      )}
    >
      {children}
      {error && (
        <p className="text-sm text-red-600 mt-1.5" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
