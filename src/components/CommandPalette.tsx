import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { ContactInfo, Language, ProjectItem } from '../types/portfolio';
import { getUiText } from '../i18n/translations';
import { useToast } from './ToastProvider';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  language: Language;
  colorMode: 'dark' | 'light';
  onToggleColorMode: () => void;
  onToggleLanguage: () => void;
  contactInfo: ContactInfo;
  flagshipProject?: ProjectItem;
}

export function CommandPalette({
  open,
  onClose,
  language,
  colorMode,
  onToggleColorMode,
  onToggleLanguage,
  contactInfo,
  flagshipProject,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const t = getUiText(language);
  const { pushToast } = useToast();

  useEffect(() => {
    if (!open) {
      setQuery('');
    }
  }, [open]);

  const commands = useMemo(() => {
    const jump = (id: string) => {
      onClose();
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const copyText = async (value: string) => {
      try {
        await navigator.clipboard.writeText(value);
        pushToast(`${value} — ${t.contact.copied}`, 'success');
      } catch {
        pushToast('Clipboard unavailable', 'error');
      }
      onClose();
    };

    return [
      {
        id: 'nav-hero',
        group: t.command.navigation,
        label: language === 'uz' ? 'Bosh sahifa (Hero)' : 'Home (Hero)',
        iconClass: 'fa-solid fa-compass',
        run: () => jump('hero'),
      },
      {
        id: 'nav-about',
        group: t.command.navigation,
        label: t.nav.about,
        iconClass: 'fa-solid fa-user-tie',
        run: () => jump('about'),
      },
      {
        id: 'nav-skills',
        group: t.command.navigation,
        label: t.nav.skills,
        iconClass: 'fa-solid fa-layer-group',
        run: () => jump('skills'),
      },
      {
        id: 'nav-projects',
        group: t.command.navigation,
        label: t.nav.projects,
        iconClass: 'fa-solid fa-cube',
        run: () => jump('projects'),
      },
      {
        id: 'nav-experience',
        group: t.command.navigation,
        label: t.nav.experience,
        iconClass: 'fa-solid fa-award',
        run: () => jump('experience'),
      },
      {
        id: 'nav-contact',
        group: t.command.navigation,
        label: t.nav.contact,
        iconClass: 'fa-solid fa-paper-plane',
        run: () => jump('contact'),
      },
      {
        id: 'act-theme',
        group: t.command.actions,
        label: t.command.toggleTheme,
        iconClass: colorMode === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon',
        run: () => {
          onToggleColorMode();
          onClose();
        },
      },
      {
        id: 'act-lang',
        group: t.command.actions,
        label: t.command.toggleLang,
        iconClass: 'fa-solid fa-language',
        run: () => {
          onToggleLanguage();
          onClose();
        },
      },
      {
        id: 'act-email',
        group: t.command.actions,
        label: `${t.command.copyEmail} (${contactInfo.email})`,
        iconClass: 'fa-solid fa-envelope',
        run: () => copyText(contactInfo.email),
      },
      {
        id: 'act-phone',
        group: t.command.actions,
        label: `${t.command.copyPhone} (${contactInfo.phone})`,
        iconClass: 'fa-solid fa-phone',
        run: () => copyText(contactInfo.phone),
      },
      ...(flagshipProject?.liveUrl
        ? [
            {
              id: 'act-flagship',
              group: t.command.actions,
              label: t.command.openFlagship,
              iconClass: 'fa-solid fa-arrow-up-right-from-square',
              run: () => {
                window.open(flagshipProject.liveUrl, '_blank', 'noopener,noreferrer');
                onClose();
              },
            },
          ]
        : []),
    ];
  }, [
    language,
    colorMode,
    contactInfo,
    flagshipProject,
    t,
    onClose,
    onToggleColorMode,
    onToggleLanguage,
    pushToast,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) => c.label.toLowerCase().includes(q));
  }, [commands, query]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[125] bg-black/70 flex items-start justify-center pt-24 px-4"
        >
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-xl border border-[#C9A86A]/45 bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#8A6D3B]/25">
              <i className="fa-solid fa-magnifying-glass text-sm text-[var(--accent-gold)]" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.command.placeholder}
                className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)]/60 focus:outline-none"
              />
              <span className="font-mono-tech text-[11px] text-[var(--accent-bronze)]">
                {t.command.closeHint}
              </span>
            </div>

            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {filtered.map((cmd) => (
                <button
                  key={cmd.id}
                  type="button"
                  onClick={cmd.run}
                  className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-left text-sm text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors group"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-md border border-[#8A6D3B]/30 bg-[var(--bg-primary)] flex items-center justify-center shrink-0">
                      <i className={`${cmd.iconClass} text-xs text-[var(--accent-gold)]`} />
                    </span>
                    <span className="truncate">{cmd.label}</span>
                  </span>
                  <span className="text-[11px] text-[var(--accent-bronze)] shrink-0">
                    {cmd.group}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
