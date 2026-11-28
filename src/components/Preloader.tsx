import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface PreloaderProps {
  enabled: boolean;
  respectReducedMotion: boolean;
  onComplete: () => void;
}

export function Preloader({ enabled, respectReducedMotion, onComplete }: PreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(enabled);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      respectReducedMotion && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!enabled || prefersReduced) {
      setVisible(false);
      onComplete();
      return;
    }

    let rafId = 0;
    const startTime = performance.now();
    const duration = 1350;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Snappy Jitter-inspired exponential ease out
      const eased = 1 - Math.pow(1 - t, 3);
      const nextVal = Math.round(eased * 100);
      setProgress(nextVal);

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        window.setTimeout(() => {
          setVisible(false);
          onComplete();
        }, 220);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [enabled, respectReducedMotion, onComplete]);

  // Subtle ambient gold particles inside preloader
  useEffect(() => {
    if (!visible) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = Array.from({ length: 34 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 0.8 + Math.random() * 1.6,
      vx: (Math.random() - 0.5) * 0.28,
      vy: -0.15 - Math.random() * 0.35,
      alpha: 0.15 + Math.random() * 0.55,
    }));

    let animId = 0;
    const draw = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) p.y = window.innerHeight + 10;
        if (p.x < -10) p.x = window.innerWidth + 10;
        if (p.x > window.innerWidth + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(201, 168, 106, ${p.alpha})`;
        ctx.fill();
      }
      animId = requestAnimationFrame(draw);
    };
    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="jq-preloader"
          initial={{ opacity: 1 }}
          exit={{
            y: '-100%',
            transition: { duration: 0.65, ease: [0.76, 0, 0.24, 1] },
          }}
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#090806] select-none overflow-hidden"
        >
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 48%, rgba(201, 168, 106, 0.1) 0%, rgba(9, 8, 6, 0) 58%)',
            }}
          />

          <div className="relative z-10 flex flex-col items-center">
            {/* Animated Gold JQ Monogram */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="mb-8"
            >
              <svg
                width="124"
                height="124"
                viewBox="0 0 120 120"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-label="JQ Monogram"
              >
                <motion.circle
                  cx="60"
                  cy="60"
                  r="54"
                  stroke="url(#jqGoldGrad)"
                  strokeWidth="1.2"
                  initial={{ pathLength: 0, opacity: 0.3 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
                />
                <motion.circle
                  cx="60"
                  cy="60"
                  r="47"
                  stroke="rgba(138, 109, 59, 0.38)"
                  strokeWidth="0.75"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
                />
                {/* Letter J */}
                <motion.path
                  d="M46 36 V69 C46 78 39 83 32 81 C28 80 26 77 26 74"
                  stroke="url(#jqGoldGrad)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.85, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                />
                {/* Letter Q */}
                <motion.circle
                  cx="73"
                  cy="57"
                  r="17"
                  stroke="url(#jqGoldGrad)"
                  strokeWidth="2.4"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.85, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
                />
                <motion.path
                  d="M76 64 L90 79"
                  stroke="url(#jqGoldGrad)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.45, delay: 0.65, ease: [0.16, 1, 0.3, 1] }}
                />
                <defs>
                  <linearGradient id="jqGoldGrad" x1="12" y1="12" x2="108" y2="108" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#E8D2A6" />
                    <stop offset="50%" stopColor="#C9A86A" />
                    <stop offset="100%" stopColor="#8A6D3B" />
                  </linearGradient>
                </defs>
              </svg>
            </motion.div>

            {/* Name & Progress */}
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.15 }}
              className="font-editorial text-xl tracking-[0.28em] text-[#F6F2E9] mb-4"
            >
              JAVOHIR QOBILOV
            </motion.p>

            <div className="w-48 h-[1px] bg-[#1C1712] overflow-hidden mb-3">
              <div
                className="h-full bg-gradient-to-r from-[#8A6D3B] via-[#C9A86A] to-[#E8D2A6] transition-transform duration-100 origin-left"
                style={{ transform: `scaleX(${progress / 100})` }}
              />
            </div>

            <span className="tabular-nums text-xs tracking-[0.24em] text-[#C9A86A]">
              {String(progress).padStart(2, '0')}%
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
