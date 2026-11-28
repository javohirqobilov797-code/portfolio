import { useCallback, useEffect, useMemo, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { DEFAULT_PORTFOLIO_CMS } from './data/defaultPortfolio';
import type { Language, PortfolioCMS, ProjectItem } from './types/portfolio';
import { getUiText } from './i18n/translations';
import { ToastProvider } from './components/ToastProvider';
import { Preloader } from './components/Preloader';
import { LuxuryChrome } from './components/LuxuryChrome';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { SkillsSection } from './components/SkillsSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { CommandPalette } from './components/CommandPalette';
import { AdminAuthModal } from './components/AdminAuthModal';
import { AdminDashboard } from './components/admin/AdminDashboard';

gsap.registerPlugin(ScrollTrigger);

const LIGHT_LUXURY_THEME = {
  bgPrimary: '#FAF7F2',
  bgSurface: '#F2ECE1',
  bgElevated: '#E8DFCF',
  accentBronze: '#7A5B2A',
  accentGold: '#B08844',
  accentGoldLight: '#8A6525',
  accentGoldInk: '#845E20',
  textSecondary: '#4B4135',
  textPrimary: '#17130E',
};

function PortfolioExperience() {
  const [cms, setCms] = useState<PortfolioCMS>(DEFAULT_PORTFOLIO_CMS);
  const [language, setLanguage] = useState<Language>('uz');
  const [colorMode, setColorMode] = useState<'dark' | 'light'>('dark');
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  // Admin auth token stored strictly in React memory (never localStorage/sessionStorage)
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string>('');
  const [viewMode, setViewMode] = useState<'public' | 'admin'>('public');

  // Load live CMS from backend
  useEffect(() => {
    fetch('/api/portfolio')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { cms?: PortfolioCMS } | null) => {
        if (data?.cms) {
          setCms(data.cms);
          setLanguage(data.cms.siteSettings.defaultLanguage || 'uz');
        }
      })
      .catch(() => {
        // Default CMS remains active if network unavailable
      });

    // Track initial visit
    fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'page_view', label: 'Portfolio visit' }),
    }).catch(() => {});
  }, []);

  // Global Ctrl+K / Cmd+K shortcut for Atelier Command Palette
  useEffect(() => {
    if (viewMode !== 'public') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setCommandOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode]);

  // Apply dynamic CSS theme variables (Day/Light Alabaster vs Night/Dark Obsidian) and SEO metadata
  useEffect(() => {
    const root = document.documentElement;
    if (colorMode === 'dark') {
      root.classList.add('dark');
      root.style.setProperty('--bg-primary', cms.theme.bgPrimary);
      root.style.setProperty('--bg-surface', cms.theme.bgSurface);
      root.style.setProperty('--bg-elevated', cms.theme.bgElevated);
      root.style.setProperty('--accent-bronze', cms.theme.accentBronze);
      root.style.setProperty('--accent-gold', cms.theme.accentGold);
      root.style.setProperty('--accent-gold-light', cms.theme.accentGoldLight);
      root.style.setProperty('--accent-gold-ink', cms.theme.accentGoldLight);
      root.style.setProperty('--text-secondary', cms.theme.textSecondary);
      root.style.setProperty('--text-primary', cms.theme.textPrimary);
    } else {
      root.classList.remove('dark');
      root.style.setProperty('--bg-primary', LIGHT_LUXURY_THEME.bgPrimary);
      root.style.setProperty('--bg-surface', LIGHT_LUXURY_THEME.bgSurface);
      root.style.setProperty('--bg-elevated', LIGHT_LUXURY_THEME.bgElevated);
      root.style.setProperty('--accent-bronze', LIGHT_LUXURY_THEME.accentBronze);
      root.style.setProperty('--accent-gold', LIGHT_LUXURY_THEME.accentGold);
      root.style.setProperty('--accent-gold-light', LIGHT_LUXURY_THEME.accentGoldLight);
      root.style.setProperty('--accent-gold-ink', LIGHT_LUXURY_THEME.accentGoldInk);
      root.style.setProperty('--text-secondary', LIGHT_LUXURY_THEME.textSecondary);
      root.style.setProperty('--text-primary', LIGHT_LUXURY_THEME.textPrimary);
    }

    const radiusMap = { sharp: '4px', classic: '12px', soft: '20px' };
    root.style.setProperty('--radius-card', radiusMap[cms.theme.borderRadius] || '12px');

    if (cms.seo.metaTitle) {
      document.title = cms.seo.metaTitle;
    }
    const updateMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el && content) el.setAttribute('content', content);
    };
    updateMeta('meta[name="description"]', cms.seo.metaDescription);
    updateMeta('meta[name="keywords"]', cms.seo.keywords);
    updateMeta('meta[property="og:title"]', cms.seo.ogTitle);
    updateMeta('meta[property="og:description"]', cms.seo.ogDescription);
  }, [cms, colorMode]);

  // Lenis Smooth Scrolling + GSAP ScrollTrigger sync
  useEffect(() => {
    if (viewMode !== 'public') return;
    const prefersReduced =
      cms.animations.respectReducedMotion &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!cms.animations.enabled || !cms.animations.smoothScroll || prefersReduced) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const rafTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(rafTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(rafTick);
      lenis.destroy();
    };
  }, [
    viewMode,
    cms.animations.enabled,
    cms.animations.smoothScroll,
    cms.animations.respectReducedMotion,
  ]);

  const handleProjectInspect = useCallback((project: ProjectItem) => {
    fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'project_click',
        projectId: project.id,
        label: `Inspected: ${project.titleEn}`,
      }),
    }).catch(() => {});
  }, []);

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true);
  }, []);

  const toggleColorMode = useCallback(() => {
    setColorMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage((prev) => (prev === 'uz' ? 'en' : 'uz'));
  }, []);

  const orderedVisibleSections = useMemo(() => {
    return [...cms.sections]
      .filter((s) => s.visible)
      .sort((a, b) => a.order - b.order);
  }, [cms.sections]);

  const effectiveAnimationsEnabled =
    cms.animations.enabled &&
    !(
      cms.animations.respectReducedMotion &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );

  // Admin Dashboard View (Strictly authenticated, dark executive console)
  if (viewMode === 'admin' && adminToken) {
    return (
      <AdminDashboard
        token={adminToken}
        adminEmail={adminEmail}
        onExitToSite={() => setViewMode('public')}
        onLogout={() => {
          setAdminToken(null);
          setAdminEmail('');
          setViewMode('public');
        }}
        onCmsSynced={(updated) => setCms(updated)}
      />
    );
  }

  const t = getUiText(language);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-300">
      {!preloaderDone && (
        <Preloader
          enabled={cms.animations.preloaderEnabled && cms.animations.enabled}
          respectReducedMotion={cms.animations.respectReducedMotion}
          onComplete={handlePreloaderComplete}
        />
      )}

      <LuxuryChrome
        enabled={cms.animations.enabled}
        customCursor={cms.animations.customCursor}
        respectReducedMotion={cms.animations.respectReducedMotion}
      />

      <Navbar
        language={language}
        onLanguageChange={setLanguage}
        colorMode={colorMode}
        onToggleColorMode={toggleColorMode}
        sections={cms.sections}
        onSecretAdminClick={() => setAuthModalOpen(true)}
        isAdminAuthenticated={Boolean(adminToken)}
        onOpenDashboard={() => setViewMode('admin')}
      />

      {cms.siteSettings.maintenanceMode ? (
        <main className="flex-1 flex items-center justify-center px-6 pt-24 pb-16">
          <div className="max-w-lg w-full rounded-xl border border-[#C9A86A]/40 bg-[var(--bg-surface)] p-10 text-center">
            <span className="font-imperial text-4xl text-[var(--accent-gold-ink)] tracking-[0.2em] block mb-4">
              JQ
            </span>
            <h1 className="font-editorial text-3xl text-[var(--text-primary)] mb-3">
              {t.common.maintenanceTitle}
            </h1>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              {language === 'uz'
                ? cms.siteSettings.maintenanceMessageUz
                : cms.siteSettings.maintenanceMessageEn}
            </p>
          </div>
        </main>
      ) : (
        <main className="flex-1">
          {orderedVisibleSections.map((section) => {
            switch (section.key) {
              case 'hero':
                return (
                  <HeroSection
                    key={section.id}
                    hero={cms.hero}
                    profile={cms.profile}
                    skillsCount={cms.skills.length}
                    language={language}
                    animations={cms.animations}
                    accentGold={cms.theme.accentGold}
                    colorMode={colorMode}
                  />
                );
              case 'about':
                return (
                  <AboutSection
                    key={section.id}
                    profile={cms.profile}
                    experience={cms.experience}
                    achievements={cms.achievements}
                    skillsCount={cms.skills.length}
                    texts={cms.texts}
                    language={language}
                    animationsEnabled={effectiveAnimationsEnabled}
                  />
                );
              case 'skills':
                return (
                  <SkillsSection
                    key={section.id}
                    skills={cms.skills}
                    texts={cms.texts}
                    language={language}
                    animationsEnabled={effectiveAnimationsEnabled}
                  />
                );
              case 'projects':
                return (
                  <ProjectsSection
                    key={section.id}
                    projects={cms.projects}
                    texts={cms.texts}
                    language={language}
                    animationsEnabled={effectiveAnimationsEnabled}
                    onProjectInspect={handleProjectInspect}
                  />
                );
              case 'experience':
                return null;
              case 'contact':
                return (
                  <ContactSection
                    key={section.id}
                    contactInfo={cms.contactInfo}
                    texts={cms.texts}
                    language={language}
                    animationsEnabled={effectiveAnimationsEnabled}
                  />
                );
              default:
                return null;
            }
          })}
        </main>
      )}

      <Footer
        contactInfo={cms.contactInfo}
        texts={cms.texts}
        language={language}
        onOpenCommandPalette={() => setCommandOpen(true)}
      />

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        language={language}
        colorMode={colorMode}
        onToggleColorMode={toggleColorMode}
        onToggleLanguage={toggleLanguage}
        contactInfo={cms.contactInfo}
        flagshipProject={cms.projects[0]}
      />

      <AdminAuthModal
        open={authModalOpen}
        language={language}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={(token, email) => {
          setAdminToken(token);
          setAdminEmail(email);
          setAuthModalOpen(false);
          setViewMode('admin');
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <PortfolioExperience />
    </ToastProvider>
  );
}
