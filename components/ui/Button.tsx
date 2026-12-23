import Link from "next/link";
import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export { cn };

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  href?: string;
  external?: boolean;
}

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-club-blue text-white border border-club-blue hover:bg-club-blue-dark hover:border-club-blue-dark active:bg-navy",
  secondary:
    "bg-white text-club-blue border border-club-blue/40 hover:bg-club-tint hover:border-club-blue active:bg-line",
  outline: "bg-transparent text-white border border-white/50 hover:bg-white/10 hover:border-white active:bg-white/20",
  ghost:
    "bg-transparent text-club-blue border border-club-blue/40 hover:text-club-blue-dark hover:border-club-blue hover:bg-club-tint active:bg-line",
};

const sizes: Record<ButtonSize, string> = {
  sm: "min-h-10 px-4 py-2 text-sm",
  md: "min-h-11 px-5 py-2.5 text-base",
  lg: "min-h-12 px-7 py-3 text-base",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", href, external, children, ...props }, ref) => {
    const classes = cn(
      "inline-flex items-center justify-center gap-2 rounded-sm text-center font-display font-semibold uppercase leading-tight tracking-wide transition-colors duration-200 disabled:pointer-events-none disabled:opacity-50",
      variants[variant],
      sizes[size],
      className
    );

    if (href) {
      if (external) {
        return (
          <a href={href} className={classes} target="_blank" rel="noopener noreferrer">
            {children}
          </a>
        );
      }
      return (
        <Link href={href} className={classes}>
          {children}
        </Link>
      );
    }

    return (
      <button ref={ref} className={classes} {...props}>
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
