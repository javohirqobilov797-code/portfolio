import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';
import type {
  AchievementItem,
  ExperienceItem,
  Language,
  ProfileData,
  WebsiteTexts,
} from '../types/portfolio';
import { getUiText } from '../i18n/translations';
import { RotatingMonogramSeal } from './RotatingMonogramSeal';

interface AboutSectionProps {
  profile: ProfileData;
  experience: ExperienceItem[];
  achievements: AchievementItem[];
  skillsCount: number;
  texts: WebsiteTexts;
  language: Language;
  animationsEnabled: boolean;
}

function AnimatedStatCard({
  value,
  suffix = '',
  label,
  animateNumbers,
}: {
  value: number;
  suffix?: string;
  label: string;
  animateNumbers: boolean;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [display, setDisplay] = useState(animateNumbers ? 0 : value);

  useEffect(() => {
    if (!animateNumbers) {
      setDisplay(value);
      return;
    }
    if (!inView) return;

    let rafId = 0;
    const start = performance.now();
    const duration = 900;

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [inView, value, animateNumbers]);

  return (
    <motion.div
      ref={ref}
      whileHover={animateNumbers ? { y: -3 } : undefined}
      transition={{ type: 'spring', stiffness: 360, damping: 24 }}
      className="rounded-xl border border-[#8A6D3B]/30 bg-[var(--bg-surface)] p-5 transition-colors hover:border-[#C9A86A]/70"
    >
      <div className="font-imperial text-3xl sm:text-4xl font-semibold text-[var(--accent-gold-ink)] tabular-nums">
        {display}
        {suffix}
      </div>
      <div className="mt-1.5 text-xs sm:text-sm text-[var(--text-secondary)]">
        {label}
      </div>
    </motion.div>
  );
}

export function AboutSection({
  profile,
  experience,
  achievements,
  skillsCount,
  texts,
  language,
  animationsEnabled,
}: AboutSectionProps) {
  const [imgError, setImgError] = useState(false);
  const [photoTilt, setPhotoTilt] = useState({ rx: 0, ry: 0 });
  const t = getUiText(language);

  useEffect(() => {
    setImgError(false);
  }, [profile.photoUrl]);

  const kicker = language === 'uz' ? texts.aboutKickerUz : texts.aboutKickerEn;
  const heading = language === 'uz' ? texts.aboutHeadingUz : texts.aboutHeadingEn;
  const title = language === 'uz' ? profile.titleUz : profile.titleEn;
  const bio = language === 'uz' ? profile.bioUz : profile.bioEn;
  const location = language === 'uz' ? profile.locationUz : profile.locationEn;
  const availability = language === 'uz' ? profile.availabilityUz : profile.availabilityEn;

  const workItems = experience.filter((item) => item.type === 'experience');
  const eduItems = experience.filter((item) => item.type === 'education');

  const getLangPercent = (idx: number, levelStr: string) => {
    const l = levelStr.toLowerCase();
    if (l.includes('ona') || l.includes('native')) return 100;
    if (l.includes('c1') || l.includes('mukammal') || l.includes('proficient')) return 90;
    if (l.includes('b2') || l.includes('erkin') || l.includes('fluent')) return 82;
    return Math.max(70, 95 - idx * 10);
  };

  const spring = { type: 'spring' as const, stiffness: 240, damping: 26 };

  return (
    <section
      id="about"
      className="relative py-24 sm:py-32 bg-[var(--bg-primary)] transition-colors duration-300"
    >
      <div className="mx-auto max-w-[1280px] px-6">
        {/* Top Row: Eyebrow & Heading Left + Rotating Monogram Seal Right */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <motion.div
            initial={animationsEnabled ? { opacity: 0, y: 24 } : false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={spring}
            className="max-w-3xl"
          >
            <p className="text-xs tracking-[0.22em] uppercase text-[var(--accent-gold-ink)]">
              {kicker}
            </p>
            <h2 className="font-imperial mt-3 text-3xl sm:text-5xl font-semibold text-[var(--text-primary)] leading-[1.08] [text-wrap:balance]">
              {heading}
            </h2>
          </motion.div>

          <div className="hidden md:block shrink-0">
            <RotatingMonogramSeal
              monogram="JQ"
              size={128}
              animated={animationsEnabled}
            />
          </div>
        </div>

        {/* Main Split: Framed Dimmed Portrait Left (5 cols), Bio + 4 Stat Cards + Languages Card Right (7 cols) */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <motion.div
            initial={animationsEnabled ? { opacity: 0, y: 28, scale: 0.97 } : false}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={spring}
            onMouseMove={(e) => {
              if (!animationsEnabled) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const px = (e.clientX - rect.left) / rect.width - 0.5;
              const py = (e.clientY - rect.top) / rect.height - 0.5;
              setPhotoTilt({ rx: -py * 4.5, ry: px * 4.5 });
            }}
            onMouseLeave={() => setPhotoTilt({ rx: 0, ry: 0 })}
            style={{
              transform: `perspective(1000px) rotateX(${photoTilt.rx}deg) rotateY(${photoTilt.ry}deg)`,
              transition: 'transform 240ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            className="lg:col-span-5"
          >
            <div className="relative h-full min-h-[380px] rounded-2xl border border-[#8A6D3B]/35 bg-[var(--bg-surface)] overflow-hidden shadow-md dark:shadow-none">
              {!imgError && profile.photoUrl ? (
                <img
                  src={profile.photoUrl}
                  alt={profile.fullName}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover object-top brightness-[0.80] contrast-[1.07] saturate-[0.86]"
                />
              ) : (
                <div className="flex h-full min-h-[380px] flex-col items-center justify-center bg-gradient-to-br from-[#1C1712] to-[#090806] p-8 text-center">
                  <span className="font-imperial text-5xl text-[#C9A86A] mb-3">JQ</span>
                  <span className="text-sm text-[#D8D2C7]">{profile.fullName}</span>
                </div>
              )}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/85 via-black/35 to-transparent"
              />
              <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-between gap-2 text-xs text-white">
                <span className="font-editorial text-lg text-[#E8D2A6]">
                  {profile.fullName}
                </span>
                <span className="flex items-center gap-1.5 text-[#F6F2E9]/90">
                  <i className="fa-solid fa-location-dot text-xs text-[#E8D2A6]" />
                  {location}
                </span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={animationsEnabled ? { opacity: 0, y: 28 } : false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ ...spring, delay: 0.08 }}
            className="lg:col-span-7 flex flex-col justify-between gap-8"
          >
            <div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--accent-gold-ink)]">
                <span>{title}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[var(--text-secondary)]">{availability}</span>
              </div>
              <p className="mt-5 text-base sm:text-lg text-[var(--text-primary)] leading-relaxed">
                {bio}
              </p>
            </div>

            {/* 4-Column Stat Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <AnimatedStatCard
                value={profile.experienceYears}
                suffix="+"
                label={t.about.yearsExp}
                animateNumbers={animationsEnabled}
              />
              <AnimatedStatCard
                value={profile.projectsCompleted}
                suffix="+"
                label={t.about.projectsDone}
                animateNumbers={animationsEnabled}
              />
              <AnimatedStatCard
                value={profile.clientSatisfaction}
                suffix="%"
                label={t.about.satisfaction}
                animateNumbers={animationsEnabled}
              />
              <AnimatedStatCard
                value={skillsCount}
                suffix="+"
                label={language === 'uz' ? 'Texnologiyalar' : 'Technologies'}
                animateNumbers={animationsEnabled}
              />
            </div>

            {/* Languages Card with Progress Bars */}
            <div className="rounded-xl border border-[#8A6D3B]/30 bg-[var(--bg-surface)] p-6">
              <div className="flex items-center gap-2.5 text-sm font-medium text-[var(--accent-gold-ink)]">
                <i className="fa-solid fa-earth-americas text-sm text-[var(--accent-gold)]" />
                <span>{t.about.languagesLabel}</span>
              </div>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-5">
                {profile.languages.map((langItem, idx) => {
                  const lvl = language === 'uz' ? langItem.levelUz : langItem.levelEn;
                  const pct = getLangPercent(idx, lvl);
                  return (
                    <div key={langItem.id}>
                      <div className="flex items-baseline justify-between text-xs">
                        <span className="font-medium text-[var(--text-primary)]">
                          {language === 'uz' ? langItem.nameUz : langItem.nameEn}
                        </span>
                        <span className="text-[var(--text-secondary)]">{lvl}</span>
                      </div>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#8A6D3B] to-[#E8D2A6]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom 3-Column Row: Experience | Education | Achievements (exact loyixa-ten.vercel.app layout) */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Column 1: Work Experience */}
          <motion.div
            initial={animationsEnabled ? { opacity: 0, y: 20 } : false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={spring}
            className="rounded-2xl border border-[#8A6D3B]/30 bg-[var(--bg-surface)] p-6 sm:p-7"
          >
            <div className="flex items-center gap-2.5 text-sm font-semibold text-[var(--accent-gold-ink)]">
              <i className="fa-solid fa-briefcase text-sm text-[var(--accent-gold)]" />
              <h3>{t.experience.workTab}</h3>
            </div>
            <div className="mt-6 space-y-6">
              {workItems.map((item, idx) => (
                <div
                  key={item.id}
                  className={idx > 0 ? 'pt-6 border-t border-[#8A6D3B]/20' : ''}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--accent-gold-ink)]">
                    <span>{item.organization}</span>
                    <span className="font-mono-tech tabular-nums text-[var(--text-secondary)]">
                      {item.period}
                    </span>
                  </div>
                  <h4 className="mt-1.5 text-base font-medium text-[var(--text-primary)]">
                    {language === 'uz' ? item.roleUz : item.roleEn}
                  </h4>
                  <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                    {language === 'uz' ? item.descriptionUz : item.descriptionEn}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Column 2: Education */}
          <motion.div
            initial={animationsEnabled ? { opacity: 0, y: 20 } : false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ ...spring, delay: 0.08 }}
            className="rounded-2xl border border-[#8A6D3B]/30 bg-[var(--bg-surface)] p-6 sm:p-7"
          >
            <div className="flex items-center gap-2.5 text-sm font-semibold text-[var(--accent-gold-ink)]">
              <i className="fa-solid fa-graduation-cap text-sm text-[var(--accent-gold)]" />
              <h3>{t.experience.eduTab}</h3>
            </div>
            <div className="mt-6 space-y-6">
              {eduItems.map((item, idx) => (
                <div
                  key={item.id}
                  className={idx > 0 ? 'pt-6 border-t border-[#8A6D3B]/20' : ''}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--accent-gold-ink)]">
                    <span>{item.organization}</span>
                    <span className="font-mono-tech tabular-nums text-[var(--text-secondary)]">
                      {item.period}
                    </span>
                  </div>
                  <h4 className="mt-1.5 text-base font-medium text-[var(--text-primary)]">
                    {language === 'uz' ? item.roleUz : item.roleEn}
                  </h4>
                  <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                    {language === 'uz' ? item.descriptionUz : item.descriptionEn}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Column 3: Achievements */}
          <motion.div
            initial={animationsEnabled ? { opacity: 0, y: 20 } : false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ ...spring, delay: 0.16 }}
            className="rounded-2xl border border-[#8A6D3B]/30 bg-[var(--bg-surface)] p-6 sm:p-7"
          >
            <div className="flex items-center gap-2.5 text-sm font-semibold text-[var(--accent-gold-ink)]">
              <i className="fa-solid fa-trophy text-sm text-[var(--accent-gold)]" />
              <h3>{t.experience.achievementsTitle}</h3>
            </div>
            <div className="mt-6 space-y-6">
              {achievements.map((ach, idx) => (
                <div
                  key={ach.id}
                  className={idx > 0 ? 'pt-6 border-t border-[#8A6D3B]/20' : ''}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--accent-gold-ink)]">
                    <span>{ach.issuer}</span>
                    <span className="font-mono-tech tabular-nums text-[var(--text-secondary)]">
                      {ach.year}
                    </span>
                  </div>
                  <h4 className="mt-1.5 text-base font-medium text-[var(--text-primary)]">
                    {language === 'uz' ? ach.titleUz : ach.titleEn}
                  </h4>
                  <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                    {language === 'uz' ? ach.descriptionUz : ach.descriptionEn}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
