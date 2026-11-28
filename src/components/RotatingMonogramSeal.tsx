import { motion, useScroll, useTransform } from 'motion/react';

interface RotatingMonogramSealProps {
  text?: string;
  monogram?: string;
  size?: number;
  animated?: boolean;
  className?: string;
}

export function RotatingMonogramSeal({
  text = 'JAVOHIR QOBILOV · DIGITAL ARCHITECT · CREATIVE CRAFT · ',
  monogram = 'JQ',
  size = 128,
  animated = true,
  className = '',
}: RotatingMonogramSealProps) {
  const { scrollYProgress } = useScroll();
  const scrollRotate = useTransform(scrollYProgress, [0, 1], [0, 240]);

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative flex items-center justify-center select-none pointer-events-none ${className}`}
      aria-hidden="true"
    >
      {/* Outer dashed ring driven by scroll */}
      <motion.svg
        viewBox="0 0 140 140"
        style={animated ? { rotate: scrollRotate } : undefined}
        className="absolute inset-0 h-full w-full"
      >
        <circle
          cx="70"
          cy="70"
          r="66"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.75"
          strokeDasharray="2 5"
          className="text-[var(--accent-gold)]/55"
        />
      </motion.svg>

      {/* Continuously orbiting circular text */}
      <motion.svg
        viewBox="0 0 140 140"
        animate={animated ? { rotate: 360 } : undefined}
        transition={
          animated ? { duration: 22, repeat: Infinity, ease: 'linear' } : undefined
        }
        className="h-full w-full"
      >
        <defs>
          <path
            id="jq-seal-circle-path"
            d="M 70, 70 m -48, 0 a 48,48 0 1,1 96,0 a 48,48 0 1,1 -96,0"
          />
        </defs>
        <text
          fill="currentColor"
          className="text-[8.6px] tracking-[0.22em] uppercase font-medium text-[var(--accent-gold-ink)]"
        >
          <textPath href="#jq-seal-circle-path" startOffset="0%">
            {text}
          </textPath>
        </text>
      </motion.svg>

      {/* Counter-rotating inner orbital track with gold nodes */}
      <motion.svg
        viewBox="0 0 140 140"
        animate={animated ? { rotate: -360 } : undefined}
        transition={
          animated ? { duration: 14, repeat: Infinity, ease: 'linear' } : undefined
        }
        className="absolute inset-0 h-full w-full"
      >
        <circle
          cx="70"
          cy="70"
          r="30"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.8"
          className="text-[var(--accent-gold)]/45"
        />
        <circle
          cx="70"
          cy="40"
          r="2.4"
          fill="currentColor"
          className="text-[var(--accent-gold-ink)]"
        />
        <circle
          cx="70"
          cy="100"
          r="2"
          fill="currentColor"
          className="text-[var(--accent-gold)]"
        />
      </motion.svg>

      {/* Central monogram */}
      <span className="font-imperial relative text-base font-semibold tracking-[0.14em] text-[var(--accent-gold-ink)]">
        {monogram}
      </span>
    </div>
  );
}
