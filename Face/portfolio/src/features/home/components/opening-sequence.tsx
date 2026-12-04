'use client';
import { useCallback, useEffect, useRef, type CSSProperties } from 'react';
import { ArrowUpRight, RotateCcw } from 'lucide-react';

const SEEN_KEY = 'vaibhav-opening-v2';

export function OpeningSequence() {
  const dialog = useRef<HTMLDialogElement>(null);
  const replay = useRef<HTMLButtonElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const active = useRef(false);
  const manual = useRef(false);
  const revealed = useRef(false);

  const reveal = useCallback(() => {
    if (revealed.current) return;
    revealed.current = true;
    document.documentElement.dataset.opening = 'reveal';
    window.dispatchEvent(new Event('portfolio:intro-reveal'));
  }, []);

  const finish = useCallback(() => {
    if (!active.current) return;
    active.current = false;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    reveal();
    dialog.current?.close();
    delete document.documentElement.dataset.opening;
    try {
      sessionStorage.setItem(SEEN_KEY, 'seen');
    } catch {}
    const target = manual.current
      ? replay.current
      : document.getElementById('hero-name');
    target?.focus({ preventScroll: true });
  }, [reveal]);

  const start = useCallback(
    (isManual: boolean) => {
      if (
        active.current ||
        matchMedia('(prefers-reduced-motion: reduce)').matches
      )
        return;
      manual.current = isManual;
      revealed.current = false;
      active.current = true;
      document.documentElement.dataset.opening = 'assembling';
      window.dispatchEvent(new Event('portfolio:intro-start'));
      dialog.current?.showModal();
      timers.current = [setTimeout(reveal, 3500), setTimeout(finish, 4400)];
    },
    [finish, reveal],
  );

  useEffect(() => {
    const screen = dialog.current;
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === 'seen';
    } catch {}
    const frame = requestAnimationFrame(() => {
      if (!seen && !location.hash && window.scrollY < 10) start(false);
    });
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const motionChange = () => {
      if (motion.matches) finish();
    };
    motion.addEventListener('change', motionChange);
    return () => {
      cancelAnimationFrame(frame);
      timers.current.forEach(clearTimeout);
      motion.removeEventListener('change', motionChange);
      active.current = false;
      delete document.documentElement.dataset.opening;
      screen?.close();
    };
  }, [start, finish]);

  return (
    <>
      <button ref={replay} className="intro-replay" onClick={() => start(true)}>
        <RotateCcw size={12} /> REPLAY INTRO
      </button>
      <dialog
        ref={dialog}
        className="opening-screen"
        aria-label="Vaibhav Sharma portfolio introduction"
        onCancel={(e) => {
          e.preventDefault();
          finish();
        }}
      >
        <div className="opening-top">
          <span>VAIBHAV SHARMA</span>
          <span>A MIND IN MOTION / 2026</span>
        </div>
        <div className="opening-grid" aria-hidden="true" />
        <span className="opening-orb" aria-hidden="true" />
        <div className="opening-type opening-name" aria-hidden="true">
          {'VAIBHAV'.split('').map((letter, i) => (
            <span
              key={i}
              style={
                {
                  '--i': i,
                  '--launch-x': `${(3 - i) * 52}px`,
                  '--launch-r': `${(i % 2 ? 1 : -1) * (70 + i * 12)}deg`,
                } as CSSProperties
              }
            >
              {letter}
            </span>
          ))}
        </div>
        <div className="opening-type opening-portfolio" aria-hidden="true">
          {'PORTFOLIO'.split('').map((letter, i) => (
            <span key={i} style={{ '--i': i } as CSSProperties}>
              {letter}
            </span>
          ))}
        </div>
        <div className="opening-bottom">
          <span>IDEAS. SYSTEMS. A LITTLE CURIOSITY.</span>
          <button autoFocus onClick={finish}>
            SKIP INTRO <ArrowUpRight size={14} />
          </button>
        </div>
        <div className="opening-progress" aria-hidden="true">
          <span />
        </div>
      </dialog>
    </>
  );
}
