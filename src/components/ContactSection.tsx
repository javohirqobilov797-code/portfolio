import React, { useState } from 'react';
import { Check, Copy, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import type { ContactInfo, Language, WebsiteTexts } from '../types/portfolio';
import { getUiText } from '../i18n/translations';
import { useToast } from './ToastProvider';

interface ContactSectionProps {
  contactInfo: ContactInfo;
  texts: WebsiteTexts;
  language: Language;
  animationsEnabled: boolean;
}

export function ContactSection({
  contactInfo,
  texts,
  language,
  animationsEnabled,
}: ContactSectionProps) {
  const t = getUiText(language);
  const { pushToast } = useToast();

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      pushToast(`${value} — ${t.contact.copied}`, 'success');
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      pushToast('Clipboard unavailable', 'error');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        telegramSent?: boolean;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        pushToast(data.error || t.contact.errorMsg, 'error');
        return;
      }

      pushToast(
        data.telegramSent ? t.contact.successWithTg : t.contact.successMsg,
        'success'
      );
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch {
      pushToast(t.contact.errorMsg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const kicker = language === 'uz' ? texts.contactKickerUz : texts.contactKickerEn;
  const heading = language === 'uz' ? texts.contactHeadingUz : texts.contactHeadingEn;
  const location = language === 'uz' ? contactInfo.locationUz : contactInfo.locationEn;

  const channels = [
    {
      key: 'phone',
      label: t.contact.phoneLabel,
      value: contactInfo.phone,
      copyValue: contactInfo.phone,
      href: `tel:${contactInfo.phone.replace(/\s+/g, '')}`,
      iconClass: 'fa-solid fa-phone',
    },
    {
      key: 'email',
      label: t.contact.emailLabel,
      value: contactInfo.email,
      copyValue: contactInfo.email,
      href: `mailto:${contactInfo.email}`,
      iconClass: 'fa-solid fa-envelope',
    },
    {
      key: 'telegram',
      label: t.contact.telegramLabel,
      value: contactInfo.telegramHandle,
      copyValue: contactInfo.telegramHandle,
      href: contactInfo.telegramUrl,
      iconClass: 'fa-brands fa-telegram',
    },
    {
      key: 'instagram',
      label: t.contact.instagramLabel,
      value: contactInfo.instagramHandle,
      copyValue: contactInfo.instagramHandle,
      href: contactInfo.instagramUrl,
      iconClass: 'fa-brands fa-instagram',
    },
    {
      key: 'github',
      label: t.contact.githubLabel,
      value: contactInfo.githubUrl.replace(/^https?:\/\//, ''),
      copyValue: contactInfo.githubUrl,
      href: contactInfo.githubUrl,
      iconClass: 'fa-brands fa-github',
    },
  ];

  const spring = { type: 'spring' as const, stiffness: 240, damping: 26 };

  return (
    <section
      id="contact"
      className="relative py-24 sm:py-32 border-t border-[#8A6D3B]/20 bg-[var(--bg-surface)]/45 transition-colors duration-300"
    >
      <div className="mx-auto max-w-[1280px] px-6">
        <motion.div
          initial={animationsEnabled ? { opacity: 0, y: 20 } : false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={spring}
          className="max-w-2xl"
        >
          <p className="text-xs tracking-[0.22em] uppercase text-[var(--accent-gold-ink)]">
            {kicker}
          </p>
          <h2 className="font-imperial mt-3 text-3xl sm:text-5xl font-semibold text-[var(--text-primary)] leading-[1.08] [text-wrap:balance]">
            {heading}
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
            {t.contact.formSubtitle}
          </p>
        </motion.div>

        {/* Exact loyixa-ten.vercel.app 2-Column Split: Unified Contact Card Left (5 cols), Form Right (7 cols) */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Column: Single Cohesive Card with Header + Divide-Y Rows + Full-Width Telegram CTA */}
          <motion.div
            initial={animationsEnabled ? { opacity: 0, y: 24 } : false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={spring}
            className="lg:col-span-5 flex flex-col justify-between gap-6"
          >
            <div className="rounded-2xl border border-[#8A6D3B]/35 bg-[var(--bg-surface)] p-6 sm:p-8">
              <div className="flex items-center justify-between border-b border-[#8A6D3B]/25 pb-5">
                <div>
                  <p className="text-xs text-[var(--accent-gold-ink)]">
                    {t.contact.directChannels}
                  </p>
                  <h3 className="font-editorial mt-1 text-2xl font-semibold text-[var(--text-primary)]">
                    {contactInfo.name}
                  </h3>
                </div>
                <span className="text-xs text-[var(--text-secondary)]">{location}</span>
              </div>

              <div className="mt-5 divide-y divide-[#8A6D3B]/15">
                {channels.map((item) => {
                  const isCopied = copiedKey === item.key;

                  return (
                    <div
                      key={item.key}
                      className="py-3.5 flex items-center justify-between gap-3 group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#8A6D3B]/35 bg-[var(--bg-primary)]">
                          <i className={`${item.iconClass} text-sm text-[var(--accent-gold)]`} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] text-[var(--text-secondary)]">
                            {item.label}
                          </p>
                          <a
                            href={item.href}
                            target={item.href.startsWith('http') ? '_blank' : undefined}
                            rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                            className="block truncate text-sm font-medium text-[var(--text-primary)] hover:text-[var(--accent-gold-ink)] transition-colors"
                          >
                            {item.value}
                          </a>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCopy(item.key, item.copyValue)}
                        aria-label={`${t.contact.copy} ${item.label}`}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#8A6D3B]/35 text-[11px] font-medium text-[var(--text-secondary)] hover:border-[#C9A86A] hover:text-[var(--accent-gold-ink)] transition-colors shrink-0"
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
                            <span className="text-[var(--accent-gold-ink)]">
                              {t.contact.copied}
                            </span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">{t.contact.copy}</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>

              <motion.a
                whileHover={animationsEnabled ? { y: -1 } : undefined}
                whileTap={animationsEnabled ? { scale: 0.98 } : undefined}
                href={contactInfo.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-magnetic="true"
                className="mt-6 w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#C9A86A] text-[#090806] text-xs font-semibold tracking-wide hover:bg-[#E8D2A6] transition-colors"
              >
                <i className="fa-brands fa-telegram text-sm" />
                <span>
                  {t.contact.openTelegram} ({contactInfo.telegramHandle})
                </span>
              </motion.a>
            </div>
          </motion.div>

          {/* Right Column: Contact Form */}
          <motion.div
            initial={animationsEnabled ? { opacity: 0, y: 24 } : false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ ...spring, delay: 0.08 }}
            className="lg:col-span-7"
          >
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-[#8A6D3B]/35 bg-[var(--bg-surface)] p-6 sm:p-8"
            >
              <h3 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                {t.contact.formTitle}
              </h3>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
                    {t.contact.namePlaceholder} *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.contact.namePlaceholder}
                    className="w-full rounded-lg border border-[#8A6D3B]/40 bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/50 focus:border-[#C9A86A] focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
                    {t.contact.emailPlaceholder} *
                  </label>
                  <input
                    type="email"
                    required
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.contact.emailPlaceholder}
                    className="w-full rounded-lg border border-[#8A6D3B]/40 bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/50 focus:border-[#C9A86A] focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
                    {t.contact.phoneLabel}
                  </label>
                  <input
                    type="tel"
                    maxLength={60}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t.contact.phonePlaceholder}
                    className="w-full rounded-lg border border-[#8A6D3B]/40 bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/50 focus:border-[#C9A86A] focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
                    {language === 'uz' ? 'Mavzu' : 'Subject'}
                  </label>
                  <input
                    type="text"
                    maxLength={180}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder={t.contact.subjectPlaceholder}
                    className="w-full rounded-lg border border-[#8A6D3B]/40 bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/50 focus:border-[#C9A86A] focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="mt-5">
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
                  {language === 'uz' ? 'Xabar matni' : 'Message'} *
                </label>
                <textarea
                  required
                  minLength={5}
                  maxLength={4000}
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t.contact.messagePlaceholder}
                  className="w-full rounded-lg border border-[#8A6D3B]/40 bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/50 focus:border-[#C9A86A] focus:outline-none transition-colors resize-y"
                />
              </div>

              <div className="mt-6 flex items-center justify-end">
                <motion.button
                  whileHover={animationsEnabled ? { y: -1 } : undefined}
                  whileTap={animationsEnabled ? { scale: 0.97 } : undefined}
                  type="submit"
                  disabled={submitting}
                  data-magnetic="true"
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-lg bg-[#C9A86A] text-[#090806] text-xs font-semibold tracking-wide hover:bg-[#E8D2A6] disabled:opacity-60 transition-colors"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{t.contact.sending}</span>
                    </>
                  ) : (
                    <>
                      <i className="fa-solid fa-paper-plane text-xs" />
                      <span>{t.contact.sendButton}</span>
                    </>
                  )}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
