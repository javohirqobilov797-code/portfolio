import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';

interface LuxuryChromeProps {
  enabled: boolean;
  customCursor: boolean;
  respectReducedMotion: boolean;
}

export function LuxuryChrome({ enabled, customCursor, respectReducedMotion }: LuxuryChromeProps) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });
  const streamScaleY = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 24,
    restDelta: 0.001,
  });
  const sparkTop = useTransform(streamScaleY, (v) => `${Math.min(Math.max(v * 100, 2), 98)}%`);

  const cursorRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const [cursorActive, setCursorActive] = useState(false);
  const [isPointerHover, setIsPointerHover] = useState(false);

  useEffect(() => {
    const prefersReduced =
      respectReducedMotion && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;

    if (!enabled || !customCursor || prefersReduced || !isFinePointer) {
      setCursorActive(false);
      return;
    }

    setCursorActive(true);
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let ringX = targetX;
    let ringY = targetY;
    let rafId = 0;
    let activeMagneticEl: HTMLElement | null = null;

    const resetMagnetic = (el: HTMLElement | null) => {
      if (el) {
        el.style.transform = '';
      }
    };

    const handleMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${targetX - 3}px, ${targetY - 3}px, 0)`;
      }

      const target = e.target as HTMLElement | null;
      const interactive = Boolean(
        target?.closest('a, button, input, textarea, select, [data-magnetic="true"]')
      );
      setIsPointerHover(interactive);

      const magneticEl = target?.closest('[data-magnetic="true"]') as HTMLElement | null;
      if (activeMagneticEl && activeMagneticEl !== magneticEl) {
        resetMagnetic(activeMagneticEl);
      }
      activeMagneticEl = magneticEl;

      if (magneticEl) {
        const rect = magneticEl.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
        magneticEl.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      }
    };

    const loop = () => {
      ringX += (targetX - ringX) * 0.16;
      ringY += (targetY - ringY) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX - 18}px, ${ringY - 18}px, 0) scale(${
          isPointerHover ? 1.45 : 1
        })`;
      }
      rafId = requestAnimationFrame(loop);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    rafId = requestAnimationFrame(loop);

    return () => {
      resetMagnetic(activeMagneticEl);
      window.removeEventListener('pointermove', handleMove);
      cancelAnimationFrame(rafId);
    };
  }, [enabled, customCursor, respectReducedMotion, isPointerHover]);

  return (
    <>
      {/* Top Hairline 24K Gold Scroll Progress Bar */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[2px] z-[95] origin-left bg-gradient-to-r from-[#8A6D3B] via-[#C9A86A] to-[#E8D2A6] pointer-events-none"
      />

      {/* Relay-Inspired Continuous Vertical Luminous Gold Stream running down the site */}
      {enabled && (
        <div
          aria-hidden="true"
          className="hidden xl:block fixed left-5 top-20 bottom-12 w-[1px] z-[40] pointer-events-none bg-[#8A6D3B]/15"
        >
          <motion.div
            style={{ scaleY: streamScaleY }}
            className="w-full h-full origin-top bg-gradient-to-b from-[#8A6D3B]/40 via-[#C9A86A] to-[#E8D2A6]"
          />
          <motion.div
            style={{ top: sparkTop }}
            className="absolute -left-[3.5px] w-2 h-8 -translate-y-1/2 rounded-full bg-gradient-to-b from-transparent via-[#E8D2A6] to-transparent shadow-[0_0_12px_rgba(201,168,106,0.9)]"
          />
        </div>
      )}

      {/* Custom Magnetic Gold Cursor (Desktop fine-pointer only) */}
      {cursorActive && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90] hidden lg:block">
          <div
            ref={cursorRef}
            className="fixed top-0 left-0 w-1.5 h-1.5 rounded-full bg-[var(--accent-gold-ink)] transition-opacity duration-200"
          />
          <div
            ref={ringRef}
            className={`fixed top-0 left-0 w-9 h-9 rounded-full border transition-[border-color,opacity] duration-200 ${
              isPointerHover
                ? 'border-[#C9A86A]/90 bg-[#C9A86A]/15'
                : 'border-[#C9A86A]/50 bg-transparent'
            }`}
          />
        </div>
      )}
    </>
  );
}
