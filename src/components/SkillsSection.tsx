import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type {
  Language,
  SkillCategory,
  SkillItem,
  WebsiteTexts,
} from '../types/portfolio';
import { getUiText } from '../i18n/translations';

interface SkillsSectionProps {
  skills: SkillItem[];
  texts: WebsiteTexts;
  language: Language;
  animationsEnabled: boolean;
}

const CATEGORIES: SkillCategory[] = [
  'Frontend Development',
  'Backend Development',
  'UI/UX Design',
  'Creative Development',
  'AI & Automation',
  'Digital Technologies',
];

function SkillFaIcon({ name }: { name: string }) {
  const map: Record<string, string> = {
    Code2: 'fa-solid fa-code',
    Layers: 'fa-solid fa-layer-group',
    Server: 'fa-solid fa-server',
    ShieldCheck: 'fa-solid fa-shield-halved',
    PenTool: 'fa-solid fa-pen-nib',
    Compass: 'fa-solid fa-compass-drafting',
    Box: 'fa-solid fa-cubes',
    Sparkles: 'fa-solid fa-wand-magic-sparkles',
    Cpu: 'fa-solid fa-microchip',
    Send: 'fa-brands fa-telegram',
    Globe: 'fa-solid fa-globe',
    Gauge: 'fa-solid fa-gauge-high',
  };
  const iconClass = map[name] || 'fa-solid fa-terminal';
  return <i className={`${iconClass} text-base text-[var(--accent-gold)]`} />;
}

export function SkillsSection({
  skills,
  texts,
  language,
  animationsEnabled,
}: SkillsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<'ALL' | SkillCategory>('ALL');
  const t = getUiText(language);

  const kicker = language === 'uz' ? texts.skillsKickerUz : texts.skillsKickerEn;
  const heading = language === 'uz' ? texts.skillsHeadingUz : texts.skillsHeadingEn;

  const filteredSkills = useMemo(() => {
    if (activeCategory === 'ALL') return skills;
    return skills.filter((s) => s.category === activeCategory);
  }, [skills, activeCategory]);

  const availableCategories = useMemo(() => {
    const present = new Set(skills.map((s) => s.category));
    return CATEGORIES.filter((cat) => present.has(cat));
  }, [skills]);

  return (
    <section
      id="skills"
      className="relative py-24 sm:py-32 border-t border-[#8A6D3B]/20 bg-[var(--bg-surface)] transition-colors duration-300"
    >
      <div className="mx-auto max-w-[1280px] px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <motion.div
            initial={animationsEnabled ? { opacity: 0, y: 20 } : false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ type: 'spring', stiffness: 250, damping: 26 }}
            className="max-w-2xl"
          >
            <p className="text-xs tracking-[0.22em] uppercase text-[var(--accent-gold-ink)] font-medium">
              {kicker}
            </p>
            <h2 className="font-imperial mt-3 text-3xl sm:text-5xl font-semibold text-[var(--text-primary)] leading-[1.08] [text-wrap:balance]">
              {heading}
            </h2>
          </motion.div>

          {/* Interactive Category Filter Buttons */}
          <motion.div
            initial={animationsEnabled ? { opacity: 0, y: 20 } : false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ type: 'spring', stiffness: 250, damping: 26 }}
            className="flex flex-wrap items-center gap-1.5 bg-[var(--bg-primary)] p-1.5 rounded-xl border border-[#8A6D3B]/30"
          >
            <button
              type="button"
              onClick={() => setActiveCategory('ALL')}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                activeCategory === 'ALL'
                  ? 'bg-[#C9A86A] text-[#090806] font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {t.skills.all}
            </button>
            {availableCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  activeCategory === cat
                    ? 'bg-[#C9A86A] text-[#090806] font-semibold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </motion.div>
        </div>

        <motion.div
          layout={animationsEnabled}
          className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 [perspective:1200px]"
        >
          <AnimatePresence mode="popLayout">
            {filteredSkills.map((skill, idx) => (
              <motion.article
                key={skill.id}
                layout={animationsEnabled}
                initial={
                  animationsEnabled
                    ? { opacity: 0, y: 20, scale: 0.96 }
                    : false
                }
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  type: 'spring',
                  stiffness: 300,
                  damping: 24,
                  delay: Math.min(idx * 0.04, 0.24),
                }}
                whileHover={animationsEnabled ? { y: -5, scale: 1.015 } : undefined}
                className="group relative overflow-hidden rounded-2xl border border-[#8A6D3B]/30 bg-[var(--bg-primary)] p-6 transition-colors duration-300 hover:border-[#C9A86A]/75 hover:shadow-[0_14px_34px_rgba(201,168,106,0.12)]"
              >
                {/* Sweeping metallic gold sheen overlay on hover */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-full w-2/3 skew-x-[-20deg] bg-gradient-to-r from-transparent via-[#C9A86A]/14 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[280%]"
                />

                <div className="relative flex items-center justify-between gap-3">
                  <div className="w-10 h-10 rounded-lg border border-[#8A6D3B]/35 bg-[var(--bg-surface)] flex items-center justify-center group-hover:border-[#C9A86A] group-hover:rotate-6 transition-all duration-300">
                    <SkillFaIcon name={skill.icon} />
                  </div>
                  <span className="font-mono-tech tabular-nums text-xs font-semibold text-[var(--accent-gold-ink)]">
                    {skill.level}%
                  </span>
                </div>

                <div className="relative mt-5">
                  <p className="text-[11px] tracking-wide text-[var(--accent-bronze)]">
                    {skill.category}
                  </p>
                  <h3 className="mt-1 text-lg font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-gold-ink)] transition-colors">
                    {skill.name}
                  </h3>
                  <p className="mt-2.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                    {language === 'uz' ? skill.descriptionUz : skill.descriptionEn}
                  </p>
                </div>

                {/* Animated Gold Proficiency Indicator */}
                <div className="relative mt-5 pt-4 border-t border-[#8A6D3B]/20">
                  <div className="w-full h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                    <motion.div
                      initial={animationsEnabled ? { scaleX: 0 } : false}
                      whileInView={{ scaleX: skill.level / 100 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full origin-left rounded-full bg-gradient-to-r from-[#8A6D3B] via-[#C9A86A] to-[#E8D2A6]"
                      style={{
                        transform: animationsEnabled ? undefined : `scaleX(${skill.level / 100})`,
                      }}
                    />
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
