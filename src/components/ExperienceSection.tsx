import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import type {
  AchievementItem,
  ExperienceItem,
  Language,
  WebsiteTexts,
} from '../types/portfolio';
import { getUiText } from '../i18n/translations';

interface ExperienceSectionProps {
  experience: ExperienceItem[];
  achievements: AchievementItem[];
  texts: WebsiteTexts;
  language: Language;
  animationsEnabled: boolean;
}

export function ExperienceSection({
  experience,
  achievements,
  texts,
  language,
  animationsEnabled,
}: ExperienceSectionProps) {
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const t = getUiText(language);
  const workItems = experience.filter((item) => item.type === 'experience');
  const eduItems = experience.filter((item) => item.type === 'education');

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 80%', 'end 30%'],
  });
  const spineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  const kicker = language === 'uz' ? texts.experienceKickerUz : texts.experienceKickerEn;
  const heading = language === 'uz' ? texts.experienceHeadingUz : texts.experienceHeadingEn;

  return (
    <section
      id="experience"
      className="relative py-24 sm:py-32 border-t border-[#8A6D3B]/20 bg-[var(--bg-surface)] transition-colors duration-300"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <motion.div
          initial={animationsEnabled ? { opacity: 0, y: 20 } : false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-14"
        >
          <p className="text-xs tracking-[0.22em] text-[var(--accent-gold-ink)] font-medium mb-3">
            {kicker}
          </p>
          <h2 className="font-editorial text-3xl sm:text-5xl text-[var(--text-primary)] tracking-tight [text-wrap:balance]">
            {heading}
          </h2>
        </motion.div>

        {/* Two-Column Experience & Education Monograph with Central Scroll-Linked Gold Spine */}
        <div
          ref={timelineRef}
          className="relative grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 mb-20"
        >
          {/* Central Vertical Scroll-Linked Gold Progress Spine (desktop) */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-[1px] bg-[#8A6D3B]/20"
          >
            <motion.div
              className="w-full h-full origin-top bg-gradient-to-b from-[#E8D2A6] via-[#C9A86A] to-[#8A6D3B]"
              style={{ scaleY: animationsEnabled ? spineScaleY : 1 }}
            />
          </div>

          {/* Work Experience (slides from left) */}
          <div>
            <div className="flex items-center gap-3 pb-4 mb-6 border-b border-[#8A6D3B]/30">
              <i className="fa-solid fa-briefcase text-sm text-[var(--accent-gold)]" />
              <h3 className="font-editorial text-2xl text-[var(--accent-gold-ink)]">
                {t.experience.workTab}
              </h3>
            </div>
            <div className="flex flex-col gap-6">
              {workItems.map((item, idx) => (
                <motion.article
                  key={item.id}
                  initial={animationsEnabled ? { opacity: 0, x: -26 } : false}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    type: 'spring',
                    stiffness: 170,
                    damping: 22,
                    delay: idx * 0.08,
                  }}
                  whileHover={animationsEnabled ? { x: 4 } : undefined}
                  className="rounded-xl border border-[#8A6D3B]/25 bg-[var(--bg-primary)] p-6 hover:border-[#C9A86A]/65 transition-colors"
                >
                  <p className="font-mono-tech tabular-nums text-xs tracking-[0.14em] text-[var(--accent-gold-ink)] mb-2">
                    {item.period} · {item.location}
                  </p>
                  <h4 className="text-lg font-semibold text-[var(--text-primary)]">
                    {language === 'uz' ? item.roleUz : item.roleEn}
                  </h4>
                  <p className="text-sm text-[var(--accent-gold-ink)] mb-3">{item.organization}</p>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {language === 'uz' ? item.descriptionUz : item.descriptionEn}
                  </p>
                </motion.article>
              ))}
            </div>
          </div>

          {/* Education (slides from right) */}
          <div>
            <div className="flex items-center gap-3 pb-4 mb-6 border-b border-[#8A6D3B]/30">
              <i className="fa-solid fa-graduation-cap text-sm text-[var(--accent-gold)]" />
              <h3 className="font-editorial text-2xl text-[var(--accent-gold-ink)]">
                {t.experience.eduTab}
              </h3>
            </div>
            <div className="flex flex-col gap-6">
              {eduItems.map((item, idx) => (
                <motion.article
                  key={item.id}
                  initial={animationsEnabled ? { opacity: 0, x: 26 } : false}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    type: 'spring',
                    stiffness: 170,
                    damping: 22,
                    delay: idx * 0.08,
                  }}
                  whileHover={animationsEnabled ? { x: -4 } : undefined}
                  className="rounded-xl border border-[#8A6D3B]/25 bg-[var(--bg-primary)] p-6 hover:border-[#C9A86A]/65 transition-colors"
                >
                  <p className="font-mono-tech tabular-nums text-xs tracking-[0.14em] text-[var(--accent-gold-ink)] mb-2">
                    {item.period} · {item.location}
                  </p>
                  <h4 className="text-lg font-semibold text-[var(--text-primary)]">
                    {language === 'uz' ? item.roleUz : item.roleEn}
                  </h4>
                  <p className="text-sm text-[var(--accent-gold-ink)] mb-3">{item.organization}</p>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {language === 'uz' ? item.descriptionUz : item.descriptionEn}
                  </p>
                </motion.article>
              ))}
            </div>
          </div>
        </div>

        {/* Honors & Achievements */}
        <div>
          <div className="flex items-center gap-3 pb-4 mb-8 border-b border-[#8A6D3B]/30">
            <i className="fa-solid fa-trophy text-sm text-[var(--accent-gold)]" />
            <h3 className="font-editorial text-2xl text-[var(--accent-gold-ink)]">
              {t.experience.achievementsTitle}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {achievements.map((ach, idx) => (
              <motion.article
                key={ach.id}
                initial={animationsEnabled ? { opacity: 0, y: 24, scale: 0.96 } : false}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  type: 'spring',
                  stiffness: 190,
                  damping: 20,
                  delay: idx * 0.09,
                }}
                whileHover={animationsEnabled ? { y: -5 } : undefined}
                className="rounded-xl border border-[#8A6D3B]/25 bg-[var(--bg-primary)] p-6 flex flex-col justify-between gap-4 hover:border-[#C9A86A]/65 transition-colors"
              >
                <div>
                  <p className="font-mono-tech tabular-nums text-xs tracking-[0.14em] text-[var(--accent-gold-ink)] mb-2">
                    {ach.year} · {ach.issuer}
                  </p>
                  <h4 className="font-editorial text-2xl text-[var(--text-primary)] mb-2">
                    {language === 'uz' ? ach.titleUz : ach.titleEn}
                  </h4>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {language === 'uz' ? ach.descriptionUz : ach.descriptionEn}
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
