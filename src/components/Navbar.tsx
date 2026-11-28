import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { HomepageSectionConfig, Language } from '../types/portfolio';
import { getUiText } from '../i18n/translations';

interface NavbarProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  colorMode: 'dark' | 'light';
  onToggleColorMode: () => void;
  sections: HomepageSectionConfig[];
  onSecretAdminClick: () => void;
  isAdminAuthenticated: boolean;
  onOpenDashboard: () => void;
}

export function Navbar({
  language,
  onLanguageChange,
  colorMode,
  onToggleColorMode,
  sections,
  onSecretAdminClick,
  isAdminAuthenticated,
  onOpenDashboard,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [secretTaps, setSecretTaps] = useState(0);
  const t = getUiText(language);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (secretTaps === 0) return;
    const timer = window.setTimeout(() => setSecretTaps(0), 3800);
    return () => window.clearTimeout(timer);
  }, [secretTaps]);

  const handleSecretOrbTap = () => {
    const next = secretTaps + 1;
    if (next >= 5) {
      setSecretTaps(0);
      if (isAdminAuthenticated) {
        onOpenDashboard();
      } else {
        onSecretAdminClick();
      }
      return;
    }
    setSecretTaps(next);
  };

  const navItems = [...sections]
    .filter((s) => s.visible && s.key !== 'hero' && s.key !== 'experience')
    .sort((a, b) => a.order - b.order)
    .slice(0, 4)
    .map((s) => ({
      id: s.key,
      label: language === 'uz' ? s.labelUz : s.labelEn,
    }));

  const scrollToSection = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-[70] transition-all duration-300 ${
          scrolled
            ? 'bg-[var(--bg-primary)]/92 border-b border-[#8A6D3B]/25 py-3.5 shadow-sm dark:shadow-none'
            : 'bg-transparent border-b border-transparent py-5'
        }`}
      >
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-6">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('hero');
            }}
            className="font-imperial text-lg sm:text-xl font-semibold tracking-[0.12em] text-[var(--text-primary)] hover:text-[var(--accent-gold-ink)] transition-colors whitespace-nowrap shrink-0"
          >
            JAVOHIR QOBILOV
          </a>

          {/* Zone 2: Clean Single-Line Navigation Links (4 links matching reference) */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-8"
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="relative py-1 text-sm font-medium tracking-wide text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 group focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A86A]"
              >
                {item.label}
                <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[var(--accent-gold)] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
              </button>
            ))}
          </nav>

          {/* Zone 3: Day/Night Toggle + Language Switcher + 5-Tap Secret Gold Orb */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Day / Night (Kun / Tun) Theme Toggle */}
            <button
              type="button"
              onClick={onToggleColorMode}
              title={colorMode === 'dark' ? t.nav.dayMode : t.nav.nightMode}
              aria-label={colorMode === 'dark' ? t.nav.dayMode : t.nav.nightMode}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#8A6D3B]/40 bg-[var(--bg-surface)] text-xs font-medium text-[var(--accent-gold-ink)] hover:border-[#C9A86A] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A86A]"
            >
              {colorMode === 'dark' ? (
                <>
                  <i className="fa-solid fa-sun text-xs text-[var(--accent-gold)]" />
                  <span className="hidden sm:inline">
                    {language === 'uz' ? 'Kun' : 'Day'}
                  </span>
                </>
              ) : (
                <>
                  <i className="fa-solid fa-moon text-xs text-[var(--accent-gold)]" />
                  <span className="hidden sm:inline">
                    {language === 'uz' ? 'Tun' : 'Night'}
                  </span>
                </>
              )}
            </button>

            <div
              role="group"
              aria-label="Language switcher"
              className="flex items-center border border-[#8A6D3B]/40 rounded-lg p-0.5 bg-[var(--bg-surface)]"
            >
              <button
                type="button"
                onClick={() => onLanguageChange('uz')}
                className={`px-2.5 py-1 text-[11px] font-semibold tracking-wider rounded transition-colors whitespace-nowrap shrink-0 ${
                  language === 'uz'
                    ? 'bg-[#C9A86A] text-[#090806]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                UZ
              </button>
              <button
                type="button"
                onClick={() => onLanguageChange('en')}
                className={`px-2.5 py-1 text-[11px] font-semibold tracking-wider rounded transition-colors whitespace-nowrap shrink-0 ${
                  language === 'en'
                    ? 'bg-[#C9A86A] text-[#090806]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                EN
              </button>
            </div>

            {isAdminAuthenticated && (
              <button
                type="button"
                onClick={onOpenDashboard}
                className="hidden sm:inline-flex items-center px-3 py-1.5 text-xs font-medium tracking-wide rounded-md border border-[#C9A86A]/50 bg-[var(--bg-elevated)] text-[var(--accent-gold-ink)] hover:bg-[#C9A86A] hover:text-[#090806] transition-colors whitespace-nowrap shrink-0"
              >
                {t.common.openAdmin}
              </button>
            )}

            {/* Secret Top-Right Circular Gold Orb / Monogram Button (Opens on 5th tap) */}
            <button
              type="button"
              onClick={handleSecretOrbTap}
              aria-label={t.adminModal.secretTooltip}
              className="group relative w-7 h-7 rounded-full border border-[#C9A86A]/50 bg-[var(--bg-surface)] flex items-center justify-center transition-all duration-200 hover:border-[#C9A86A] active:scale-90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A86A] shrink-0"
              style={{
                boxShadow: 'inset 0 0 10px rgba(201, 168, 106, 0.18)',
              }}
            >
              {secretTaps > 0 && (
                <svg
                  className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
                  viewBox="0 0 28 28"
                >
                  <circle
                    cx="14"
                    cy="14"
                    r="12.5"
                    fill="none"
                    stroke="#C9A86A"
                    strokeWidth="1.8"
                    strokeDasharray={78.5}
                    strokeDashoffset={78.5 * (1 - secretTaps / 5)}
                    className="transition-all duration-200"
                  />
                </svg>
              )}
              <span className="font-editorial text-[9px] font-semibold tracking-wider text-[var(--accent-gold-ink)]">
                JQ
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] focus-visible:outline-none"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 top-16 z-[65] md:hidden bg-[var(--bg-primary)]/98 border-b border-[#8A6D3B]/30 px-6 py-6"
          >
            <nav className="flex flex-col gap-3">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className="text-left py-2.5 text-base font-medium text-[var(--text-primary)] border-b border-[#8A6D3B]/15 hover:text-[var(--accent-gold)] transition-colors"
                >
                  {item.label}
                </button>
              ))}
              {isAdminAuthenticated && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenDashboard();
                  }}
                  className="mt-2 py-2.5 px-4 text-sm font-medium rounded-md border border-[#C9A86A]/50 bg-[var(--bg-elevated)] text-[var(--accent-gold-ink)] text-center"
                >
                  {t.common.openAdmin}
                </button>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
