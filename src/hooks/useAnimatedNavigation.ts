"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";

function followInDocument(context: Document, href: string) {
  const link = context.createElement("a");
  link.href = href;
  link.target = "_self";
  link.rel = "noopener noreferrer";
  link.hidden = true;
  context.body.append(link);
  link.click();
  link.remove();
}

export function useAnimatedNavigation(duration: number) {
  const [opening, setOpening] = useState(false);
  const pending = useRef<{
    link: HTMLAnchorElement;
    href: string;
    target: string;
    onNavigate?: () => void;
  } | null>(null);

  useEffect(() => {
    const destination = pending.current;
    if (!opening || !destination) return;
    let finished = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const complete = () => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      const currentDest = pending.current;
      pending.current = null;
      setOpening(false);

      if (!currentDest || !currentDest.link.isConnected) return;
      currentDest.onNavigate?.();

      if (currentDest.target !== "_blank") {
        followInDocument(document, currentDest.href);
      }
    };

    const frame = requestAnimationFrame(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        timer = setTimeout(complete, 120);
        return;
      }

      const animations = destination.link
        .getAnimations({ subtree: true })
        .filter((animation) => {
          const end = animation.effect?.getComputedTiming().endTime;
          return (
            typeof end === "number" &&
            Number.isFinite(end) &&
            end > 0 &&
            animation.playState !== "finished"
          );
        });

      timer = setTimeout(complete, duration + 120);
      if (animations.length) {
        void Promise.allSettled(animations.map((a) => a.finished)).then(
          complete,
        );
      }
    });

    return () => {
      finished = true;
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      pending.current = null;
    };
  }, [opening, duration]);

  const activate = (
    event: MouseEvent<HTMLAnchorElement>,
    animate: () => void,
    onNavigate?: () => void,
  ) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.currentTarget.hasAttribute("download")
    ) {
      return;
    }

    const link = event.currentTarget;
    const isBlank = link.target === "_blank";

    if (isBlank) {
      try {
        const opened = window.open(link.href, "_blank", "noopener,noreferrer");
        if (opened) opened.opener = null;
      } catch {}
      event.preventDefault();
      animate();
      setOpening(true);
      pending.current = {
        link,
        href: link.href,
        target: link.target,
        onNavigate,
      };
      return;
    }

    event.preventDefault();
    animate();
    setOpening(true);
    pending.current = {
      link,
      href: link.href,
      target: link.target,
      onNavigate,
    };
  };

  return { opening, activate };
}
