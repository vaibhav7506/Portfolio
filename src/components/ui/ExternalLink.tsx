import React, { type ComponentPropsWithoutRef, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

interface ExternalLinkProps extends ComponentPropsWithoutRef<"a"> {
  href: string;
  children: ReactNode;
  showArrow?: boolean;
  arrowSize?: number;
}

export function ExternalLink({
  href,
  children,
  showArrow = false,
  arrowSize = 14,
  className = "",
  ...props
}: ExternalLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-1 hover:text-accent transition-colors ${className}`}
      {...props}
    >
      {children}
      {showArrow && (
        <ArrowUpRight
          size={arrowSize}
          aria-hidden="true"
          className="shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        />
      )}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
