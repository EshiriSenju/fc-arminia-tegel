import { cn } from "@/lib/utils";

export function SocialLinks({
  instagram,
  facebook,
  className,
  size = "md",
}: {
  instagram?: string;
  facebook?: string;
  className?: string;
  size?: "sm" | "md";
}) {
  const links = [
    instagram && { href: instagram, label: "Instagram", icon: InstagramIcon },
    facebook && { href: facebook, label: "Facebook", icon: FacebookIcon },
  ].filter(Boolean) as {
    href: string;
    label: string;
    icon: typeof InstagramIcon;
  }[];

  if (links.length === 0) return null;

  const box = size === "sm" ? "h-9 w-9" : "h-11 w-11";
  const icon = size === "sm" ? "h-4 w-4" : "h-5 w-5";

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {links.map(({ href, label, icon: Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className={cn(
            box,
            "inline-flex items-center justify-center rounded-sm border border-club-blue/25 bg-club-blue/10 text-club-blue transition-colors hover:bg-club-blue hover:text-white hover:border-club-blue"
          )}
        >
          <Icon className={icon} />
        </a>
      ))}
    </div>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 1.17.054 1.805.249 2.227.413a4.902 4.902 0 0 1 1.772 1.153 4.902 4.902 0 0 1 1.153 1.772c.164.422.359 1.057.413 2.227.058 1.266.07 1.646.07 4.85s-.012 3.584-.07 4.85c-.054 1.17-.249 1.805-.413 2.227a4.902 4.902 0 0 1-1.153 1.772 4.902 4.902 0 0 1-1.772 1.153c-.422.164-1.057.359-2.227.413-1.266.058-1.646.07-4.85.07s-3.584-.012-4.85-.07c-1.17-.054-1.805-.249-2.227-.413a4.902 4.902 0 0 1-1.772-1.153 4.902 4.902 0 0 1-1.153-1.772c-.164-.422-.359-1.057-.413-2.227C2.175 15.747 2.163 15.367 2.163 12s.012-3.584.07-4.85c.054-1.17.249-1.805.413-2.227a4.902 4.902 0 0 1 1.153-1.772 4.902 4.902 0 0 1 1.772-1.153c.422-.164 1.057-.359 2.227-.413C8.416 2.175 8.796 2.163 12 2.163zm0 1.622c-3.16 0-3.533.012-4.775.069-1.005.046-1.552.217-1.914.362a3.296 3.296 0 0 0-1.193.778 3.296 3.296 0 0 0-.778 1.193c-.145.362-.316.909-.362 1.914-.057 1.242-.069 1.615-.069 4.775s.012 3.533.069 4.775c.046 1.005.217 1.552.362 1.914.17.448.397.827.778 1.193.366.381.745.608 1.193.778.362.145.909.316 1.914.362 1.242.057 1.615.069 4.775.069s3.533-.012 4.775-.069c1.005-.046 1.552-.217 1.914-.362a3.296 3.296 0 0 0 1.193-.778 3.296 3.296 0 0 0 .778-1.193c.145-.362.316-.909.362-1.914.057-1.242.069-1.615.069-4.775s-.012-3.533-.069-4.775c-.046-1.005-.217-1.552-.362-1.914a3.296 3.296 0 0 0-.778-1.193 3.296 3.296 0 0 0-1.193-.778c-.362-.145-.909-.316-1.914-.362-1.242-.057-1.615-.069-4.775-.069zm0 3.351a5.864 5.864 0 1 1 0 11.728 5.864 5.864 0 0 1 0-11.728zm0 1.622a4.242 4.242 0 1 0 0 8.484 4.242 4.242 0 0 0 0-8.484zm6.406-4.465a1.44 1.44 0 1 1-2.881 0 1.44 1.44 0 0 1 2.881 0z" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}
