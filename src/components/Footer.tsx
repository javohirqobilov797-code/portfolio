import type { ContactInfo, Language, WebsiteTexts } from '../types/portfolio';
import { getUiText } from '../i18n/translations';

interface FooterProps {
  contactInfo: ContactInfo;
  texts: WebsiteTexts;
  language: Language;
  onOpenCommandPalette: () => void;
}

export function Footer({
  contactInfo,
  texts,
  language,
  onOpenCommandPalette,
}: FooterProps) {
  const t = getUiText(language);
  const location = language === 'uz' ? contactInfo.locationUz : contactInfo.locationEn;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-[#8A6D3B]/30 bg-[var(--bg-primary)] py-14 transition-colors duration-300">
      <div className="mx-auto max-w-[1280px] px-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8">
          <div>
            <p className="font-imperial text-2xl font-semibold text-[var(--accent-gold-ink)]">
              {contactInfo.name}
            </p>
            <p className="font-display-serif italic mt-2 text-base text-[var(--text-secondary)]">
              {texts.footerTagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={contactInfo.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Telegram"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#8A6D3B]/40 bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[#C9A86A] hover:text-[var(--accent-gold-ink)] transition-colors"
            >
              <i className="fa-brands fa-telegram text-base" />
            </a>
            <a
              href={contactInfo.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#8A6D3B]/40 bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[#C9A86A] hover:text-[var(--accent-gold-ink)] transition-colors"
            >
              <i className="fa-brands fa-instagram text-base" />
            </a>
            <a
              href={contactInfo.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#8A6D3B]/40 bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[#C9A86A] hover:text-[var(--accent-gold-ink)] transition-colors"
            >
              <i className="fa-brands fa-github text-base" />
            </a>
            <a
              href={`mailto:${contactInfo.email}`}
              aria-label="Email"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#8A6D3B]/40 bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[#C9A86A] hover:text-[var(--accent-gold-ink)] transition-colors"
            >
              <i className="fa-solid fa-envelope text-sm" />
            </a>

            <button
              type="button"
              onClick={onOpenCommandPalette}
              title={t.nav.commandHint}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg border border-[#8A6D3B]/40 bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-secondary)] hover:border-[#C9A86A] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
            >
              <i className="fa-solid fa-terminal text-[10px] text-[var(--accent-gold)]" />
              <span className="font-mono-tech">Ctrl+K</span>
            </button>

            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#8A6D3B]/45 bg-[var(--bg-surface)] text-xs font-medium text-[var(--accent-gold-ink)] hover:border-[#C9A86A] hover:-translate-y-0.5 transition-all whitespace-nowrap"
            >
              <span>{t.footer.backToTop}</span>
              <i className="fa-solid fa-arrow-up text-[11px]" />
            </button>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#8A6D3B]/20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-[var(--text-secondary)]">
          <p>{texts.footerCopyright}</p>
          <p>{location}</p>
        </div>
      </div>
    </footer>
  );
}
