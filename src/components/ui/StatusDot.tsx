import React from "react";

export type StatusTone = "success" | "warning" | "error" | "accent" | "muted";

interface StatusDotProps {
  tone?: StatusTone;
  pulse?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const tones: Record<StatusTone, string> = {
  success: "bg-success",
  warning: "bg-warning",
  error: "bg-error",
  accent: "bg-accent",
  muted: "bg-text-3",
};

const sizes = {
  sm: "w-1.5 h-1.5",
  md: "w-2 h-2",
  lg: "w-2.5 h-2.5",
};

export function StatusDot({
  tone = "success",
  pulse = true,
  size = "sm",
  className = "",
}: StatusDotProps) {
  const dotColor = tones[tone];
  const sizeClass = sizes[size];

  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex items-center justify-center shrink-0 ${sizeClass} ${className}`}
    >
      <span
        className={`inline-block rounded-full ${sizeClass} ${dotColor} ${pulse ? "animate-pulse" : ""}`}
      />
    </span>
  );
}
