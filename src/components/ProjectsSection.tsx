import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Grid,
  Layers,
  Sparkles,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import type { Language, ProjectItem, WebsiteTexts } from '../types/portfolio';
import { getUiText } from '../i18n/translations';

interface ProjectsSectionProps {
  projects: ProjectItem[];
  texts: WebsiteTexts;
  language: Language;
  animationsEnabled: boolean;
  onProjectInspect: (project: ProjectItem) => void;
}

function isSafeHttpUrl(url: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url, window.location.origin);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function getHostnameLabel(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

function ProjectMediaFrame({
  src,
  alt,
  className = '',
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#1C1712] to-[#090806] p-6 text-center ${className}`}
      >
        <span className="font-imperial text-3xl text-[#C9A86A] mb-2">JQ</span>
        <span className="text-xs text-[#D8D2C7]/80">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}

/**
 * Relay-Inspired Interactive 3D Tilting Spatial Flow Stage
 * Combines 3D mouse-reactive perspective tilt, animated SVG light-stream beams,
 * and clickable live deployment routing nodes.
 */
function RelaySpatialStage({
  projects,
  language,
  animationsEnabled,
  onSelectProject,
}: {
  projects: ProjectItem[];
  language: Language;
  animationsEnabled: boolean;
  onSelectProject: (p: ProjectItem) => void;
}) {
  const t = getUiText(language);
  const [stageTilt, setStageTilt] = useState({ rx: 3, ry: -3 });
  const [activeNodeIdx, setActiveNodeIdx] = useState(0);

  const featuredNodes = useMemo(() => projects.slice(0, 4), [projects]);
  const activeProject = featuredNodes[activeNodeIdx] || projects[0];

  const handleStageMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!animationsEnabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setStageTilt({ rx: -py * 8, ry: px * 10 });
  };

  if (!activeProject) return null;

  return (
    <motion.div
      initial={animationsEnabled ? { opacity: 0, y: 24 } : false}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      onMouseMove={handleStageMove}
      onMouseLeave={() => setStageTilt({ rx: 2, ry: -2 })}
      className="mb-14 [perspective:1400px]"
    >
      <div
        style={{
          transform: animationsEnabled
            ? `rotateX(${stageTilt.rx}deg) rotateY(${stageTilt.ry}deg)`
            : undefined,
          transition: 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="relative rounded-2xl border border-[#C9A86A]/35 bg-[var(--bg-surface)] p-6 sm:p-8 lg:p-10 overflow-hidden"
      >
        {/* Relay Animated SVG Gold Light-Beam Flow Background */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1000 260"
          fill="none"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-45"
          preserveAspectRatio="none"
        >
          <path
            d="M 0 130 C 220 20, 420 240, 680 120 C 820 55, 920 140, 1000 110"
            stroke="rgba(138, 109, 59, 0.35)"
            strokeWidth="1.5"
          />
          <motion.path
            d="M 0 130 C 220 20, 420 240, 680 120 C 820 55, 920 140, 1000 110"
            stroke="url(#relayGoldStream)"
            strokeWidth="2.5"
            strokeDasharray="160 840"
            animate={animationsEnabled ? { strokeDashoffset: [1000, 0] } : undefined}
            transition={{ duration: 3.6, repeat: Infinity, ease: 'linear' }}
          />
          <defs>
            <linearGradient id="relayGoldStream" x1="0" y1="0" x2="1000" y2="0">
              <stop offset="0%" stopColor="rgba(201,168,106,0)" />
              <stop offset="50%" stopColor="#E8D2A6" />
              <stop offset="100%" stopColor="rgba(201,168,106,0)" />
            </linearGradient>
          </defs>
        </svg>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div>
              <p className="text-xs tracking-[0.2em] text-[var(--accent-gold-ink)] font-medium mb-2 flex items-center gap-2">
                <i className="fa-solid fa-bolt text-[var(--accent-gold)]" />
                <span>{t.projects.relayTitle}</span>
              </p>
              <p className="text-sm text-[var(--text-secondary)] max-w-2xl leading-relaxed">
                {t.projects.relaySubtitle}
              </p>
            </div>

            {/* Interactive Relay Signal Nodes */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {featuredNodes.map((node, idx) => {
                const active = idx === activeNodeIdx;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setActiveNodeIdx(idx)}
                    className={`group text-left rounded-xl border p-3.5 transition-all duration-200 ${
                      active
                        ? 'border-[#C9A86A] bg-[var(--bg-elevated)] -translate-y-0.5'
                        : 'border-[#8A6D3B]/25 bg-[var(--bg-primary)] hover:border-[#C9A86A]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-mono-tech tabular-nums text-[11px] text-[var(--accent-gold-ink)]">
                        0{idx + 1}
                      </span>
                      <i
                        className={`fa-solid fa-arrow-up-right-from-square text-[10px] transition-opacity ${
                          active ? 'opacity-100 text-[var(--accent-gold)]' : 'opacity-40'
                        }`}
                      />
                    </div>
                    <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                      {language === 'uz' ? node.titleUz : node.titleEn}
                    </p>
                    <p className="text-[11px] text-[var(--accent-bronze)] truncate mt-0.5">
                      {getHostnameLabel(node.liveUrl)}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tilted 3D Preview Card for Selected Relay Node */}
          <div className="lg:col-span-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeProject.id}
                initial={animationsEnabled ? { opacity: 0, y: 12, scale: 0.97 } : false}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.97 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-xl border border-[#C9A86A]/45 bg-[var(--bg-primary)] overflow-hidden shadow-xl"
              >
                <div className="relative aspect-[16/10] bg-[#090806]">
                  <ProjectMediaFrame
                    src={activeProject.imageUrl}
                    alt={language === 'uz' ? activeProject.titleUz : activeProject.titleEn}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#090806]/90 via-[#090806]/25 to-transparent pointer-events-none"
                  />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2">
                    <span className="font-mono-tech text-[11px] text-[#E8D2A6] truncate">
                      {getHostnameLabel(activeProject.liveUrl)}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSelectProject(activeProject)}
                        className="px-2.5 py-1 rounded bg-[#14110D]/90 border border-[#C9A86A]/50 text-[11px] text-[#F6F2E9] hover:border-[#E8D2A6] whitespace-nowrap shrink-0"
                      >
                        {t.projects.details}
                      </button>
                      {isSafeHttpUrl(activeProject.liveUrl) && (
                        <a
                          href={activeProject.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#C9A86A] text-[#090806] text-[11px] font-semibold hover:bg-[#E8D2A6] whitespace-nowrap shrink-0"
                        >
                          <span>{t.projects.liveSite}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function TiltProjectCard({
  project,
  language,
  animationsEnabled,
  onSelect,
}: {
  project: ProjectItem;
  language: Language;
  animationsEnabled: boolean;
  onSelect: () => void;
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const t = getUiText(language);
  const title = language === 'uz' ? project.titleUz : project.titleEn;
  const description = language === 'uz' ? project.descriptionUz : project.descriptionEn;

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!animationsEnabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 6, ry: px * 6 });
  };

  const handleMouseLeave = () => setTilt({ rx: 0, ry: 0 });

  return (
    <motion.article
      layout={animationsEnabled}
      initial={animationsEnabled ? { opacity: 0, y: 28, scale: 0.97 } : false}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      className="group rounded-xl border border-[#8A6D3B]/30 bg-[var(--bg-surface)] overflow-hidden flex flex-col hover:border-[#C9A86A]/75"
    >
      <motion.div
        initial={animationsEnabled ? { clipPath: 'inset(100% 0% 0% 0%)' } : false}
        whileInView={{ clipPath: 'inset(0% 0% 0% 0%)' }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
        onClick={onSelect}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect();
          }
        }}
        className="relative aspect-[4/3] overflow-hidden bg-[#090806] cursor-pointer focus-visible:outline-none"
      >
        <ProjectMediaFrame
          src={project.imageUrl}
          alt={title}
          className="transition-transform duration-700 group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#090806]/90 via-[#090806]/25 to-transparent pointer-events-none"
        />

        {/* Animated Gold Corner Reticle Brackets on Hover */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3.5 left-3.5 w-4 h-4 border-t border-l border-[#E8D2A6] opacity-0 -translate-x-1 -translate-y-1 group-hover:opacity-90 group-hover:translate-x-0 group-hover:translate-y-0 transition-all duration-300"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3.5 right-3.5 w-4 h-4 border-t border-r border-[#E8D2A6] opacity-0 translate-x-1 -translate-y-1 group-hover:opacity-90 group-hover:translate-x-0 group-hover:translate-y-0 transition-all duration-300"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-11 left-3.5 w-4 h-4 border-b border-l border-[#E8D2A6] opacity-0 -translate-x-1 translate-y-1 group-hover:opacity-90 group-hover:translate-x-0 group-hover:translate-y-0 transition-all duration-300"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-11 right-3.5 w-4 h-4 border-b border-r border-[#E8D2A6] opacity-0 translate-x-1 translate-y-1 group-hover:opacity-90 group-hover:translate-x-0 group-hover:translate-y-0 transition-all duration-300"
        />

        <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between gap-2 text-xs text-[#E8D2A6]">
          <span className="truncate">
            {project.category} · <span className="tabular-nums">{project.year}</span>
          </span>
          <span className="inline-flex items-center gap-1 opacity-85 group-hover:opacity-100 shrink-0">
            {t.projects.details}{' '}
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </motion.div>

      <div className="p-6 flex-1 flex flex-col justify-between gap-5">
        <div>
          <h3 className="font-editorial text-2xl text-[var(--text-primary)] mb-2 group-hover:text-[var(--accent-gold-ink)] transition-colors">
            {title}
          </h3>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-3">
            {description}
          </p>
        </div>

        <div className="pt-4 border-t border-[#8A6D3B]/20 flex flex-col gap-3">
          {project.liveUrl && (
            <p className="font-mono-tech text-[11px] text-[var(--accent-gold-ink)] truncate">
              {getHostnameLabel(project.liveUrl)}
            </p>
          )}
          <p className="text-xs text-[var(--accent-bronze)] leading-relaxed">
            {project.techStack.join(' · ')}
          </p>

          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-4">
              {isSafeHttpUrl(project.liveUrl) && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onSelect}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-gold-ink)] hover:opacity-80 transition-opacity whitespace-nowrap shrink-0"
                >
                  <span>{t.projects.liveSite}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              {isSafeHttpUrl(project.githubUrl) && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0"
                >
                  <i className="fa-brands fa-github text-sm" />
                  <span>{t.projects.sourceCode}</span>
                </a>
              )}
            </div>

            <button
              type="button"
              onClick={onSelect}
              className="text-xs font-medium text-[var(--text-primary)] hover:text-[var(--accent-gold)] transition-colors whitespace-nowrap shrink-0"
            >
              {t.projects.details}
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

function RelayStreamView({
  projects,
  language,
  animationsEnabled,
  onSelect,
}: {
  projects: ProjectItem[];
  language: Language;
  animationsEnabled: boolean;
  onSelect: (p: ProjectItem) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 80%', 'end 20%'],
  });
  const spineScale = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const t = getUiText(language);

  return (
    <div ref={containerRef} className="relative py-4">
      {/* Central Luminous Gold Relay Spine */}
      <div
        aria-hidden="true"
        className="hidden lg:block absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-[2px] bg-[#8A6D3B]/20"
      >
        <motion.div
          style={{ scaleY: animationsEnabled ? spineScale : 1 }}
          className="w-full h-full origin-top bg-gradient-to-b from-[#E8D2A6] via-[#C9A86A] to-[#8A6D3B]"
        />
      </div>

      <div className="space-y-10">
        {projects.map((project, idx) => {
          const isLeft = idx % 2 === 0;
          const title = language === 'uz' ? project.titleUz : project.titleEn;
          const desc = language === 'uz' ? project.descriptionUz : project.descriptionEn;

          return (
            <motion.article
              key={project.id}
              initial={
                animationsEnabled ? { opacity: 0, x: isLeft ? -28 : 28 } : false
              }
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ type: 'spring', stiffness: 170, damping: 22 }}
              className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
            >
              <div
                className={`lg:col-span-5 ${
                  isLeft ? 'lg:col-start-1' : 'lg:col-start-8'
                } rounded-xl border border-[#8A6D3B]/35 bg-[var(--bg-surface)] overflow-hidden hover:border-[#C9A86A] transition-colors group`}
              >
                <div
                  onClick={() => onSelect(project)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelect(project);
                    }
                  }}
                  className="relative aspect-[16/10] bg-[#090806] cursor-pointer overflow-hidden"
                >
                  <ProjectMediaFrame
                    src={project.imageUrl}
                    alt={title}
                    className="transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#090806]/85 via-transparent to-transparent pointer-events-none"
                  />
                  <span className="absolute bottom-3 left-4 font-mono-tech text-[11px] text-[#E8D2A6]">
                    0{idx + 1} · {getHostnameLabel(project.liveUrl)}
                  </span>
                </div>

                <div className="p-5">
                  <h3 className="font-editorial text-2xl text-[var(--text-primary)] mb-2">
                    {title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-2 mb-4">
                    {desc}
                  </p>
                  <div className="flex items-center justify-between gap-3">
                    {isSafeHttpUrl(project.liveUrl) && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#C9A86A] text-[#090806] text-xs font-semibold hover:bg-[#E8D2A6] transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>{t.projects.liveSite}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => onSelect(project)}
                      className="text-xs font-medium text-[var(--accent-gold-ink)] hover:underline whitespace-nowrap shrink-0"
                    >
                      {t.projects.details}
                    </button>
                  </div>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </div>
  );
}

export function ProjectsSection({
  projects,
  texts,
  language,
  animationsEnabled,
  onProjectInspect,
}: ProjectsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'grid' | 'relay' | 'carousel'>('grid');
  const [carouselIdx, setCarouselIdx] = useState(0);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [lightboxImageIdx, setLightboxImageIdx] = useState(0);
  const t = getUiText(language);

  const sortedProjects = useMemo(
    () => [...projects].sort((a, b) => a.order - b.order),
    [projects]
  );

  const categories = useMemo(() => {
    const set = new Set(sortedProjects.map((p) => p.category));
    return Array.from(set);
  }, [sortedProjects]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'ALL') return sortedProjects;
    return sortedProjects.filter((p) => p.category === selectedCategory);
  }, [sortedProjects, selectedCategory]);

  const currentCarouselProject = filtered[carouselIdx % Math.max(filtered.length, 1)];

  const openModal = (project: ProjectItem) => {
    setActiveProject(project);
    setLightboxImageIdx(0);
    onProjectInspect(project);
  };

  const kicker = language === 'uz' ? texts.projectsKickerUz : texts.projectsKickerEn;
  const heading = language === 'uz' ? texts.projectsHeadingUz : texts.projectsHeadingEn;

  return (
    <section
      id="projects"
      className="relative py-24 sm:py-32 border-t border-[#8A6D3B]/20 bg-[var(--bg-primary)] transition-colors duration-300"
    >
      <div className="mx-auto max-w-[1280px] px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs tracking-[0.22em] uppercase text-[var(--accent-gold-ink)] font-medium">
              {kicker}
            </p>
            <h2 className="font-imperial mt-3 text-3xl sm:text-5xl font-semibold text-[var(--text-primary)] leading-[1.08] [text-wrap:balance]">
              {heading}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Category Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1 bg-[var(--bg-surface)] p-1 rounded-xl border border-[#8A6D3B]/30">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('ALL');
                  setCarouselIdx(0);
                }}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === 'ALL'
                    ? 'bg-[#C9A86A] text-[#090806] font-semibold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t.projects.all}
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setCarouselIdx(0);
                  }}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    selectedCategory === cat
                      ? 'bg-[#C9A86A] text-[#090806] font-semibold'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Grid vs Relay 3D vs Carousel Switch */}
            <div className="flex items-center gap-1 bg-[var(--bg-surface)] p-1 rounded-xl border border-[#8A6D3B]/30">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === 'grid'
                    ? 'bg-[var(--bg-elevated)] text-[var(--accent-gold-ink)] border border-[#C9A86A]/40'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Grid className="w-3.5 h-3.5" />
                <span>{t.projects.gridView}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('relay')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === 'relay'
                    ? 'bg-[var(--bg-elevated)] text-[var(--accent-gold-ink)] border border-[#C9A86A]/40'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t.projects.relayView}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('carousel')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === 'carousel'
                    ? 'bg-[var(--bg-elevated)] text-[var(--accent-gold-ink)] border border-[#C9A86A]/40'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{t.projects.carouselView}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Relay 3D Interactive Architecture & Tilting Flow Stage */}
        <RelaySpatialStage
          projects={sortedProjects}
          language={language}
          animationsEnabled={animationsEnabled}
          onSelectProject={openModal}
        />

        {/* Grid Presentation (3 columns on desktop matching loyixa-ten.vercel.app) */}
        {viewMode === 'grid' && (
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filtered.map((project) => (
                <TiltProjectCard
                  key={project.id}
                  project={project}
                  language={language}
                  animationsEnabled={animationsEnabled}
                  onSelect={() => openModal(project)}
                />
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Relay 3D Stream Presentation */}
        {viewMode === 'relay' && (
          <RelayStreamView
            projects={filtered}
            language={language}
            animationsEnabled={animationsEnabled}
            onSelect={openModal}
          />
        )}

        {/* Interactive Luxury Carousel Presentation */}
        {viewMode === 'carousel' && currentCarouselProject && (
          <div className="rounded-xl border border-[#8A6D3B]/35 bg-[var(--bg-surface)] overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-7 relative aspect-[4/3] lg:aspect-auto lg:min-h-[440px] bg-[#090806]">
                <ProjectMediaFrame
                  src={currentCarouselProject.imageUrl}
                  alt={
                    language === 'uz'
                      ? currentCarouselProject.titleUz
                      : currentCarouselProject.titleEn
                  }
                />
              </div>
              <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-between gap-6">
                <div>
                  <p className="text-xs tracking-[0.18em] text-[var(--accent-gold-ink)] mb-3">
                    {currentCarouselProject.category} ·{' '}
                    <span className="tabular-nums">{currentCarouselProject.year}</span>
                  </p>
                  <h3 className="font-editorial text-3xl text-[var(--text-primary)] mb-4">
                    {language === 'uz'
                      ? currentCarouselProject.titleUz
                      : currentCarouselProject.titleEn}
                  </h3>
                  <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed mb-4">
                    {language === 'uz'
                      ? currentCarouselProject.descriptionUz
                      : currentCarouselProject.descriptionEn}
                  </p>
                  <p className="font-mono-tech text-xs text-[var(--accent-gold-ink)] mb-3">
                    {getHostnameLabel(currentCarouselProject.liveUrl)}
                  </p>
                  <p className="text-xs text-[var(--accent-bronze)]">
                    {currentCarouselProject.techStack.join(' · ')}
                  </p>
                </div>

                <div className="pt-6 border-t border-[#8A6D3B]/25 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    {isSafeHttpUrl(currentCarouselProject.liveUrl) && (
                      <a
                        href={currentCarouselProject.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#C9A86A] text-[#090806] text-xs font-semibold hover:bg-[#E8D2A6] transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>{t.projects.liveSite}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => openModal(currentCarouselProject)}
                      className="px-4 py-2 rounded-md border border-[#8A6D3B]/45 text-xs font-medium text-[var(--text-primary)] hover:border-[#C9A86A] transition-colors whitespace-nowrap shrink-0"
                    >
                      {t.projects.details}
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label={t.projects.prev}
                      onClick={() =>
                        setCarouselIdx((prev) => (prev - 1 + filtered.length) % filtered.length)
                      }
                      className="w-9 h-9 rounded-md border border-[#8A6D3B]/40 flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[#C9A86A] transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="tabular-nums text-xs text-[var(--accent-gold-ink)] px-2">
                      {carouselIdx + 1} / {filtered.length}
                    </span>
                    <button
                      type="button"
                      aria-label={t.projects.next}
                      onClick={() => setCarouselIdx((prev) => (prev + 1) % filtered.length)}
                      className="w-9 h-9 rounded-md border border-[#8A6D3B]/40 flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[#C9A86A] transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen Project Detail Lightbox Modal */}
      <AnimatePresence>
        {activeProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-black/85 flex items-center justify-center p-4 sm:p-8"
            onClick={() => setActiveProject(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.97 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full rounded-xl border border-[#C9A86A]/45 bg-[var(--bg-surface)] overflow-hidden max-h-[90vh] flex flex-col"
            >
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label={t.projects.close}
                className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-[var(--bg-primary)]/95 border border-[#C9A86A]/50 text-[var(--text-primary)] flex items-center justify-center hover:bg-[#C9A86A] hover:text-[#090806] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              {(() => {
                const gallery =
                  activeProject.galleryImages.length > 0
                    ? activeProject.galleryImages
                    : [activeProject.imageUrl];
                const activeSrc =
                  gallery[lightboxImageIdx % gallery.length] || activeProject.imageUrl;

                return (
                  <div className="overflow-y-auto">
                    <div className="relative aspect-[16/9] bg-[#090806]">
                      <ProjectMediaFrame
                        src={activeSrc}
                        alt={
                          language === 'uz' ? activeProject.titleUz : activeProject.titleEn
                        }
                      />
                    </div>

                    {gallery.length > 1 && (
                      <div className="flex items-center gap-2 px-6 py-3 bg-[var(--bg-primary)] border-b border-[#8A6D3B]/20 overflow-x-auto">
                        {gallery.map((img, i) => (
                          <button
                            key={`${img}-${i}`}
                            type="button"
                            onClick={() => setLightboxImageIdx(i)}
                            className={`w-16 h-11 rounded overflow-hidden border transition-all shrink-0 ${
                              i === lightboxImageIdx
                                ? 'border-[#C9A86A] opacity-100'
                                : 'border-transparent opacity-55 hover:opacity-90'
                            }`}
                          >
                            <ProjectMediaFrame src={img} alt={`Gallery ${i + 1}`} />
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="p-6 sm:p-8">
                      <p className="text-xs tracking-[0.2em] text-[var(--accent-gold-ink)] mb-2">
                        {activeProject.category} ·{' '}
                        <span className="tabular-nums">{activeProject.year}</span>
                      </p>
                      <h3 className="font-editorial text-3xl sm:text-4xl text-[var(--text-primary)] mb-3">
                        {language === 'uz' ? activeProject.titleUz : activeProject.titleEn}
                      </h3>
                      {activeProject.liveUrl && (
                        <p className="font-mono-tech text-xs text-[var(--accent-gold-ink)] mb-4">
                          {activeProject.liveUrl}
                        </p>
                      )}
                      <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed mb-6">
                        {language === 'uz'
                          ? activeProject.descriptionUz
                          : activeProject.descriptionEn}
                      </p>

                      <div className="pt-5 border-t border-[#8A6D3B]/25 flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <p className="text-[11px] tracking-[0.16em] text-[var(--accent-bronze)] mb-1">
                            {t.projects.techStack}
                          </p>
                          <p className="text-xs sm:text-sm text-[var(--accent-gold-ink)]">
                            {activeProject.techStack.join(' · ')}
                          </p>
                        </div>

                        <div className="flex items-center gap-3">
                          {isSafeHttpUrl(activeProject.liveUrl) && (
                            <a
                              href={activeProject.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#C9A86A] text-[#090806] text-xs font-semibold hover:bg-[#E8D2A6] transition-colors whitespace-nowrap shrink-0"
                            >
                              <span>{t.projects.liveSite}</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                          {isSafeHttpUrl(activeProject.githubUrl) && (
                            <a
                              href={activeProject.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-[#8A6D3B]/45 text-xs font-medium text-[var(--text-primary)] hover:border-[#C9A86A] transition-colors whitespace-nowrap shrink-0"
                            >
                              <i className="fa-brands fa-github text-sm" />
                              <span>{t.projects.sourceCode}</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
