import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "outlineLight" | "text";
type ButtonSize = "md" | "lg";

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
  className?: string;
}

type ButtonAsButton = BaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type ButtonAsLink = BaseProps & {
  href: string;
  ariaLabel?: string;
};

export type ButtonProps = ButtonAsButton | ButtonAsLink;

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-charcoal text-ivory border border-charcoal hover:bg-walnut hover:border-walnut",
  secondary:
    "bg-transparent text-charcoal border border-charcoal/40 hover:border-charcoal hover:bg-beige/40",
  outlineLight:
    "bg-transparent text-ivory border border-ivory/60 hover:border-ivory hover:bg-ivory/10",
  text: "bg-transparent text-charcoal border-b border-charcoal/40 hover:border-charcoal px-0 py-1",
};

const sizeClasses: Record<ButtonSize, string> = {
  md: "min-h-[44px] px-6 py-3 text-xs tracking-[0.16em]",
  lg: "min-h-[48px] px-8 py-4 text-xs tracking-[0.18em]",
};

function getButtonClasses(
  variant: ButtonVariant,
  size: ButtonSize,
  className: string
): string {
  const base =
    "inline-flex items-center justify-center gap-2 uppercase font-sans font-medium rounded-none transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer";
  const appliedSize =
    variant === "text"
      ? "min-h-[40px] text-xs tracking-[0.16em]"
      : sizeClasses[size];
  return `${base} ${variantClasses[variant]} ${appliedSize} ${className}`.trim();
}

export function Button(props: ButtonProps) {
  if ("href" in props && props.href !== undefined) {
    const {
      variant = "primary",
      size = "md",
      children,
      className = "",
      href,
      ariaLabel,
    } = props;
    return (
      <Link
        href={href}
        aria-label={ariaLabel}
        className={getButtonClasses(variant, size, className)}
      >
        {children}
      </Link>
    );
  }

  const {
    variant = "primary",
    size = "md",
    children,
    className = "",
    ...rest
  } = props;
  return (
    <button {...rest} className={getButtonClasses(variant, size, className)}>
      {children}
    </button>
  );
}
