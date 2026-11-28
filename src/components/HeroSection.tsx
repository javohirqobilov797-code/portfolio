import { useEffect, useRef, useState } from 'react';
import { ArrowDownRight, ArrowRight } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import type { AnimationSettings, HeroData, Language, ProfileData } from '../types/portfolio';
import { getUiText } from '../i18n/translations';
import { GoldOrbCanvas, type SculptureMode } from './GoldOrbCanvas';
import { RotatingMonogramSeal } from './RotatingMonogramSeal';

interface HeroSectionProps {
  hero: HeroData;
  profile: ProfileData;
  skillsCount: number;
  language: Language;
  animations: AnimationSettings;
  accentGold: string;
  colorMode: 'dark' | 'light';
}

function LiveTashkentClock({ label }: { label: string }) {
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const update = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Tashkent',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(new Date());
        setTimeStr(formatted);
      } catch {
        setTimeStr(new Date().toTimeString().slice(0, 8));
      }
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
      <i className="fa-regular fa-clock text-[var(--accent-gold)]" />
      <span>{label}:</span>
      <span className="font-mono-tech tabular-nums text-[var(--accent-gold-ink)]">
        {timeStr}
      </span>
    </span>
  );
}

export function HeroSection({
  hero,
  profile,
  skillsCount,
  language,
  animations,
  accentGold,
  colorMode,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const [sculptureMode, setSculptureMode] = useState<SculptureMode>('tourbillon');
  const [sculpturePaused, setSculpturePaused] = useState(false);
  const t = getUiText(language);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const orbParallaxY = useTransform(scrollYProgress, [0, 1], [0, 54]);
  const copyParallaxY = useTransform(scrollYProgress, [0, 1], [0, -24]);

  useEffect(() => {
    if (!animations.enabled) return;
    const prefersReduced =
      animations.respectReducedMotion &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const handleMove = (e: PointerEvent) => {
      if (!glowRef.current) return;
      glowRef.current.style.transform = `translate3d(${e.clientX - 320}px, ${e.clientY - 320}px, 0)`;
    };
    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [animations.enabled, animations.respectReducedMotion]);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const titleLine = language === 'uz' ? profile.titleUz : profile.titleEn;
  const locationLine = language === 'uz' ? profile.locationUz : profile.locationEn;
  const description = language === 'uz' ? hero.descriptionUz : hero.descriptionEn;
  const primaryCta = language === 'uz' ? hero.primaryCtaUz : hero.primaryCtaEn;
  const secondaryCta = language === 'uz' ? hero.secondaryCtaUz : hero.secondaryCtaEn;
  const headingWords = hero.heading.split(/\s+/).filter(Boolean);

  const heroStats = [
    {
      id: 'exp',
      value: `${profile.experienceYears}+`,
      label: t.about.yearsExp,
    },
    {
      id: 'proj',
      value: `${profile.projectsCompleted}+`,
      label: t.about.projectsDone,
    },
    {
      id: 'sat',
      value: `${profile.clientSatisfaction}%`,
      label: t.about.satisfaction,
    },
    {
      id: 'tech',
      value: `${skillsCount}+`,
      label: language === 'uz' ? 'Raqamli Texnologiyalar' : 'Core Technologies',
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative min-h-screen flex flex-col justify-between overflow-hidden pt-24 bg-[var(--bg-primary)] transition-colors duration-300"
    >
      {/* Mouse-following warm gold ambient illumination */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 w-[640px] h-[640px] rounded-full opacity-35 transition-transform duration-300 ease-out z-0"
        style={{
          background:
            colorMode === 'dark'
              ? 'radial-gradient(circle, rgba(201, 168, 106, 0.16) 0%, rgba(138, 109, 59, 0.05) 42%, transparent 72%)'
              : 'radial-gradient(circle, rgba(176, 136, 68, 0.12) 0%, rgba(122, 91, 42, 0.04) 42%, transparent 72%)',
        }}
      />

      {/* Top Gold Hairline Divider matching reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none mx-auto w-full max-w-[1280px] px-6"
      >
        <div className="gold-hairline opacity-45" />
      </div>

      {/* Main Split Content Container (max-w-[1280px]) */}
      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-6 my-auto py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column (7 cols): Title Kicker, Oversized Word-Reveal Headline, Subtitle, Description, 2 CTAs */}
          <motion.div
            style={animations.enabled ? { y: copyParallaxY } : undefined}
            className="lg:col-span-7 flex flex-col justify-center"
          >
            <motion.div
              initial={animations.enabled ? { opacity: 0, y: 14 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center gap-2.5 text-xs tracking-[0.18em] uppercase text-[var(--accent-gold-ink)]"
            >
              <span>{titleLine}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[var(--text-secondary)]">{locationLine}</span>
              <span aria-hidden="true">·</span>
              <LiveTashkentClock label={t.hero.tashkentTime} />
            </motion.div>

            {/* Word-by-word kinetic upward reveal */}
            <h1 className="font-imperial mt-5 text-5xl sm:text-6xl xl:text-[5.25rem] font-semibold leading-[0.98] tracking-[-0.015em] text-[var(--text-primary)] [text-wrap:balance]">
              {headingWords.map((word, idx) => (
                <span key={`${word}-${idx}`} className="inline-block overflow-hidden mr-4">
                  <motion.span
                    className="inline-block"
                    initial={animations.enabled ? { y: '108%', opacity: 0 } : false}
                    animate={{ y: '0%', opacity: 1 }}
                    transition={{
                      type: 'spring',
                      stiffness: 240,
                      damping: 26,
                      delay: 0.08 + idx * 0.09,
                    }}
                  >
                    {word}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.p
              initial={animations.enabled ? { opacity: 0, y: 18 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="font-editorial italic mt-4 text-xl sm:text-2xl text-[var(--accent-gold-ink)] leading-snug max-w-xl"
            >
              {hero.subtitle}
            </motion.p>

            <motion.p
              initial={animations.enabled ? { opacity: 0, y: 18 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 text-base sm:text-[17px] text-[var(--text-secondary)] leading-relaxed max-w-xl"
            >
              {description}
            </motion.p>

            <motion.div
              initial={animations.enabled ? { opacity: 0, y: 18 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                type: 'spring',
                stiffness: 240,
                damping: 24,
                delay: 0.38,
              }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <button
                type="button"
                data-magnetic="true"
                onClick={() => scrollTo('about')}
                className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-lg bg-[#C9A86A] text-[#090806] text-sm font-semibold tracking-wide transition-colors hover:bg-[#E8D2A6] active:scale-[0.97] shadow-[0_10px_28px_rgba(201,168,106,0.22)] whitespace-nowrap shrink-0"
              >
                <i className="fa-solid fa-crown text-xs" />
                <span>{primaryCta}</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                data-magnetic="true"
                onClick={() => scrollTo('contact')}
                className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-lg border border-[#8A6D3B]/55 bg-[var(--bg-surface)] text-[var(--text-primary)] text-sm font-medium tracking-wide transition-colors hover:border-[#C9A86A] hover:text-[var(--accent-gold-ink)] active:scale-[0.97] whitespace-nowrap shrink-0"
              >
                <i className="fa-solid fa-paper-plane text-xs text-[var(--accent-gold)]" />
                <span>{secondaryCta}</span>
                <ArrowDownRight className="w-4 h-4 text-[var(--accent-gold)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </button>
            </motion.div>
          </motion.div>

          {/* Right Column (5 cols): Interactive 3D Tourbillon + Floating Rotating Monogram Seal */}
          <motion.div
            style={animations.enabled ? { y: orbParallaxY } : undefined}
            initial={animations.enabled ? { opacity: 0, scale: 0.92, rotate: -4 } : false}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.9, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 relative flex flex-col items-center"
          >
            <div className="relative w-full h-[350px] sm:h-[420px] lg:h-[460px]">
              <GoldOrbCanvas
                animationsEnabled={animations.enabled}
                particlesEnabled={animations.particlesEnabled}
                intensity={animations.intensity}
                respectReducedMotion={animations.respectReducedMotion}
                accentGold={accentGold}
                sculptureMode={sculptureMode}
                paused={sculpturePaused}
                colorMode={colorMode}
              />

              {/* Rotating Circular Monogram Seal positioned bottom-right like reference */}
              <div className="hidden sm:block absolute bottom-2 right-2">
                <RotatingMonogramSeal
                  monogram="JQ"
                  size={112}
                  animated={animations.enabled}
                />
              </div>
            </div>

            {/* Compact 3D Inspection Dock */}
            <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5 rounded-lg border border-[#8A6D3B]/30 bg-[var(--bg-surface)] p-1.5">
              {(
                [
                  { id: 'tourbillon', label: t.hero.modeTourbillon, icon: 'fa-solid fa-compass-drafting' },
                  { id: 'exploded', label: t.hero.modeExploded, icon: 'fa-solid fa-cubes' },
                  { id: 'celestial', label: t.hero.modeCelestial, icon: 'fa-solid fa-sun' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSculptureMode(m.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    sculptureMode === m.id
                      ? 'bg-[#C9A86A] text-[#090806]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <i className={`${m.icon} text-[11px]`} />
                  <span>{m.label}</span>
                </button>
              ))}

              <button
                type="button"
                onClick={() => setSculpturePaused((prev) => !prev)}
                aria-label={sculpturePaused ? t.hero.resumeSpin : t.hero.pauseSpin}
                title={sculpturePaused ? t.hero.resumeSpin : t.hero.pauseSpin}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#8A6D3B]/30 text-xs font-medium text-[var(--accent-gold-ink)] hover:border-[#C9A86A] transition-colors whitespace-nowrap shrink-0"
              >
                <i className={`fa-solid ${sculpturePaused ? 'fa-play' : 'fa-pause'} text-[10px]`} />
                <span>{sculpturePaused ? t.hero.resumeSpin : t.hero.pauseSpin}</span>
              </button>
            </div>
          </motion.div>
        </div>

        {/* 4-Column Key Metrics Strip Below Hero Split (matching reference) */}
        <motion.div
          initial={animations.enabled ? { opacity: 0, y: 20 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.44, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10 pt-8 border-t border-[#8A6D3B]/25 grid grid-cols-2 md:grid-cols-4 gap-6"
        >
          {heroStats.map((stat) => (
            <div key={stat.id} className="flex flex-col">
              <span className="font-imperial text-3xl sm:text-4xl font-semibold text-[var(--accent-gold-ink)] tabular-nums">
                {stat.value}
              </span>
              <span className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)]">
                {stat.label}
              </span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Full-Width Bottom Marquee Ribbon Strip matching reference */}
      <div className="relative z-10 w-full border-y border-[#8A6D3B]/25 bg-[var(--bg-surface)]/80 py-3.5 overflow-hidden">
        <div className="animate-marquee flex items-center gap-8 text-xs tracking-[0.2em] uppercase text-[var(--accent-gold-ink)]">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-8 shrink-0">
              <span>Creative Direction</span>
              <span aria-hidden="true">·</span>
              <span>Full-Stack Architecture</span>
              <span aria-hidden="true">·</span>
              <span>Three.js & Spatial Web</span>
              <span aria-hidden="true">·</span>
              <span>Haute Digital Craft</span>
              <span aria-hidden="true">·</span>
              <span>AI & Telegram Automation</span>
              <span aria-hidden="true">·</span>
              <span>Uzbekistan · Global</span>
              <span aria-hidden="true">·</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
