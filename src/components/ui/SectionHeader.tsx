import React, { type ReactNode } from "react";

interface SectionHeaderProps {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  id?: string;
  className?: string;
  headingLevel?: "h1" | "h2" | "h3";
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  id,
  className = "",
  headingLevel = "h2",
}: SectionHeaderProps) {
  const HeadingTag = headingLevel;

  return (
    <div className={`flex flex-col space-y-3 mb-12 ${className}`}>
      <span className="font-mono text-xs font-bold text-accent tracking-widest uppercase">
        {eyebrow}
      </span>
      <HeadingTag
        id={id}
        className="text-2xl md:text-3xl font-extrabold text-text tracking-tight leading-tight"
      >
        {title}
      </HeadingTag>
      {description && (
        <p className="text-sm text-text-2 max-w-2xl font-sans leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}
