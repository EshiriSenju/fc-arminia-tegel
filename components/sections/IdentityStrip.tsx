import { Container } from "@/components/ui/Container";

const items = [
  {
    title: "Seit 1977",
    text: "Tradition und Herzblut aus Tegel.",
    icon: CalendarIcon,
  },
  {
    title: "Gemeinschaft",
    text: "Ein Verein, eine Familie, ein Zusammenhalt.",
    icon: PeopleIcon,
  },
  {
    title: "Aus Tegel",
    text: "Verwurzelt in Tegel, verbunden mit Berlin.",
    icon: PinIcon,
  },
  {
    title: "Für Tegel",
    text: "Für unseren Kiez, für unsere Zukunft.",
    icon: BallIcon,
  },
];

export function IdentityStrip() {
  return (
    <section className="relative bg-white border-b border-line">
      <div className="club-accent-bar" aria-hidden="true" />
      <Container>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-line">
          {items.map((item) => (
            <div key={item.title} className="flex gap-3 px-0 sm:px-5 py-6 lg:py-7">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-club-blue/12">
                <item.icon />
              </div>
              <div>
                <p className="text-label text-club-blue">{item.title}</p>
                <p className="mt-1 text-sm text-muted leading-snug">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

function CalendarIcon() {
  return (
    <svg className="h-5 w-5 shrink-0 text-club-blue" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="5" width="18" height="16" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function PeopleIcon() {
  return (
    <svg className="h-5 w-5 shrink-0 text-club-blue" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="9" cy="8" r="3" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="16" cy="9" r="2.2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M3.5 19c.8-3 3.2-4.5 5.5-4.5S14 16 14.7 19" stroke="currentColor" strokeWidth="1.6" />
      <path d="M14.5 14.6c1.6-.2 3.4.6 4.5 2.9" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg className="h-5 w-5 shrink-0 text-club-blue" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="10" r="2.2" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function BallIcon() {
  return (
    <svg className="h-5 w-5 shrink-0 text-club-blue" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12 3.5 14.5 9H9.5L12 3.5ZM8 14.5 4.2 11.2M16 14.5l3.8-3.3M9.5 9 7 20M14.5 9 17 20" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}
