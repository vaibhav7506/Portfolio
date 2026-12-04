'use client';
import { useEffect, useRef } from 'react';
export function Portrait() {
  const ref = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const frame = ref.current;
    if (!frame) return;
    let visible = true;
    let waiting = document.documentElement.dataset.opening === 'assembling';
    let raf = 0;
    const send = (restart = false) => {
      raf = 0;
      const box = frame.closest('section')?.getBoundingClientRect();
      const progress = box
        ? Math.min(1, Math.max(0, -box.top / box.height))
        : 0;
      frame.contentWindow?.postMessage(
        {
          type: 'portrait-state',
          visible: visible && !waiting,
          progress,
          restart,
        },
        location.origin,
      );
    };
    const scroll = () => {
      if (visible && !raf) raf = requestAnimationFrame(() => send());
    };
    const hold = () => {
      waiting = true;
      send();
    };
    const reveal = () => {
      waiting = false;
      send(true);
    };
    const loaded = () => send(waiting);
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        send();
      },
      { threshold: 0.01 },
    );
    observer.observe(frame);
    frame.addEventListener('load', loaded);
    window.addEventListener('portfolio:intro-start', hold);
    window.addEventListener('portfolio:intro-reveal', reveal);
    window.addEventListener('scroll', scroll, { passive: true });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', scroll);
      frame.removeEventListener('load', loaded);
      window.removeEventListener('portfolio:intro-start', hold);
      window.removeEventListener('portfolio:intro-reveal', reveal);
    };
  }, []);
  return (
    <iframe
      ref={ref}
      className="portrait-viewport"
      src="/portrait/index.html"
      title="Vaibhav’s interactive particle portrait. Move to scatter, drag to turn, or use the scene controls."
    />
  );
}
