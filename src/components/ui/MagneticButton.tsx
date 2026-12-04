"use client";

import {
  useRef,
  type MouseEvent,
  type MouseEventHandler,
  type ReactNode,
} from "react";

interface MagneticButtonProps {
  children: ReactNode;
  href: string;
  className?: string;
  target?: string;
  rel?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  "aria-busy"?: boolean;
  strength?: number;
  radius?: number;
}

export function MagneticButton({
  children,
  href,
  className,
  target,
  rel,
  onClick,
  "aria-busy": ariaBusy,
  strength = 16,
  radius = 70,
}: MagneticButtonProps) {
  const ref = useRef<HTMLAnchorElement>(null);

  const handleMouseMove = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const distX = e.clientX - centerX;
    const distY = e.clientY - centerY;
    const distance = Math.hypot(distX, distY);

    if (distance < radius) {
      const pullX = (distX / radius) * strength;
      const pullY = (distY / radius) * strength;
      ref.current.style.transform = `translate3d(${pullX.toFixed(2)}px, ${pullY.toFixed(2)}px, 0)`;
    } else {
      ref.current.style.transform = "translate3d(0, 0, 0)";
    }
  };

  const handleMouseLeave = () => {
    if (ref.current) {
      ref.current.style.transform = "translate3d(0, 0, 0)";
    }
  };

  return (
    <a
      ref={ref}
      href={href}
      target={target}
      rel={rel}
      onClick={onClick}
      aria-busy={ariaBusy}
      className={className}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        display: "inline-block",
        willChange: "transform",
        transition: "transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
      }}
    >
      {children}
    </a>
  );
}
