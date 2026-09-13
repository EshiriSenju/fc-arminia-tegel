type Props = {
  title: string;
  pdfRef?: string;
  children: React.ReactNode;
};

/** Groups form fields with a clear link to the PDF section they implement. */
export function FormSection({ title, pdfRef, children }: Props) {
  return (
    <section className="space-y-4">
      <div>
        <p className="text-label text-navy">{title}</p>
        {pdfRef && (
          <p className="text-xs text-club-blue mt-1">
            <span className="font-semibold">Im PDF:</span> {pdfRef}
          </p>
        )}
      </div>
      {children}
    </section>
  );
}
