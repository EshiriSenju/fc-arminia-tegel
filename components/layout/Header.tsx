"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navLinks } from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { ClubCrest } from "@/components/graphics/ClubCrest";
import { cn } from "@/lib/utils";

function NavItem({
  href,
  label,
  external,
  active,
  mobile,
}: {
  href: string;
  label: string;
  external?: boolean;
  active: boolean;
  mobile?: boolean;
}) {
  const mobileClass = cn(
    "flex min-h-13 items-center border-b border-l-4 border-b-white/10 py-3 pl-4 font-display text-xl font-bold uppercase tracking-wide transition-colors",
    active ? "border-l-light-blue bg-white/[0.06] text-white" : "border-l-transparent text-white/90 hover:text-sky"
  );
  const desktopClass = cn(
    "flex h-16 items-center whitespace-nowrap border-y-[3px] border-t-transparent px-2.5 text-label text-[0.9375rem] tracking-[0.05em] transition-colors",
    active
      ? "text-white border-b-light-blue"
      : "text-white/80 hover:text-white hover:border-b-white/30 border-b-transparent"
  );

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={mobile ? mobileClass : desktopClass}
      >
        {label}
      </a>
    );
  }

  return (
    <Link href={href} className={mobile ? mobileClass : desktopClass}>
      {label}
    </Link>
  );
}

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <header
      className={cn(
        "on-dark fixed top-0 left-0 right-0 z-50 border-b-2 border-club-blue transition-colors duration-300",
        scrolled ? "bg-navy shadow-lg shadow-navy/30" : "bg-navy"
      )}
    >
      <div className="container-site flex h-16 items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-3 min-w-0">
          <ClubCrest size="sm" priority />
          <span className="hidden sm:block whitespace-nowrap font-display text-base font-bold uppercase tracking-wide text-white leading-tight lg:hidden xl:block">
            F.C. Arminia Tegel
            <span className="block text-[0.8125rem] font-semibold text-white/75">1977 e.V.</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center" aria-label="Hauptnavigation">
          {navLinks.map((link) => {
            const active =
              !link.external &&
              (pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href)));
            return (
              <NavItem
                key={link.href}
                href={link.href}
                label={link.label}
                external={link.external}
                active={active}
              />
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Button href="/mitmachen" size="sm" className="hidden sm:inline-flex">
            Mitmachen →
          </Button>

          <button
            type="button"
            className="lg:hidden flex flex-col justify-center items-center w-11 h-11 -mr-2 gap-1.5"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Menü schließen" : "Menü öffnen"}
          >
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={cn(
                  "block h-0.5 w-6 bg-white transition-all duration-300",
                  mobileOpen && i === 0 && "translate-y-2 rotate-45",
                  mobileOpen && i === 1 && "opacity-0",
                  mobileOpen && i === 2 && "-translate-y-2 -rotate-45"
                )}
              />
            ))}
          </button>
        </div>
      </div>

      <div
        className={cn(
          "lg:hidden fixed inset-0 top-16 bg-navy transition-all duration-300 z-40 overflow-y-auto",
          mobileOpen ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"
        )}
      >
        <nav className="container-site flex flex-col py-4" aria-label="Mobile Navigation">
          {navLinks.map((link) => {
            const active = !link.external && pathname === link.href;
            return (
              <NavItem
                key={link.href}
                href={link.href}
                label={link.label}
                external={link.external}
                active={active}
                mobile
              />
            );
          })}
          <div className="pt-6 pb-10">
            <Button href="/mitmachen" size="md" className="w-full">
              Mitmachen →
            </Button>
          </div>
        </nav>
      </div>
    </header>
  );
}
