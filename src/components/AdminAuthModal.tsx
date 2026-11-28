import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Lock, ShieldCheck, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { Language } from '../types/portfolio';
import { getUiText } from '../i18n/translations';
import { useToast } from './ToastProvider';

interface AdminAuthModalProps {
  open: boolean;
  language: Language;
  onClose: () => void;
  onAuthenticated: (token: string, email: string) => void;
}

export function AdminAuthModal({
  open,
  language,
  onClose,
  onAuthenticated,
}: AdminAuthModalProps) {
  const t = getUiText(language);
  const { pushToast } = useToast();

  const [mode, setMode] = useState<'loading' | 'unclaimed' | 'env' | 'claimed'>('loading');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
    setPassword('');
    setConfirmPassword('');
    setMode('loading');

    fetch('/api/auth/status')
      .then((res) => res.json())
      .then((data: { mode?: 'env' | 'claimed' | 'unclaimed'; adminEmailHint?: string }) => {
        setMode(data.mode || 'claimed');
        if (data.adminEmailHint) {
          setEmail(data.adminEmailHint);
        }
      })
      .catch(() => {
        setMode('claimed');
      });
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || mode === 'loading') return;
    setErrorMsg(null);

    if (mode === 'unclaimed' && password !== confirmPassword) {
      setErrorMsg(t.adminModal.passwordMismatch);
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = mode === 'unclaimed' ? '/api/auth/setup' : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json()) as { token?: string; email?: string; error?: string };
      if (!res.ok || !data.token) {
        setErrorMsg(data.error || 'Authentication failed.');
        return;
      }

      pushToast(
        language === 'uz'
          ? 'Admin panelga muvaffaqiyatli kirdingiz.'
          : 'Authenticated into Admin Atelier.',
        'success'
      );
      onAuthenticated(data.token, data.email || email);
    } catch {
      setErrorMsg('Network error while authenticating.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[130] bg-[#090806]/90 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-xl border border-[#C9A86A]/45 bg-[#14110D] p-7 sm:p-8 shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="absolute top-4 right-4 w-8 h-8 rounded-full border border-[#8A6D3B]/35 bg-[#090806] text-[#D8D2C7] hover:text-[#F6F2E9] hover:border-[#C9A86A] flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-full border border-[#C9A86A]/50 bg-[#090806] flex items-center justify-center">
                {mode === 'unclaimed' ? (
                  <ShieldCheck className="w-4 h-4 text-[#C9A86A]" />
                ) : (
                  <Lock className="w-4 h-4 text-[#C9A86A]" />
                )}
              </div>
              <div>
                <h2 className="font-editorial text-2xl text-[#F6F2E9]">
                  {mode === 'unclaimed' ? t.adminModal.titleSetup : t.adminModal.titleLogin}
                </h2>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#D8D2C7]/80 mb-6 leading-relaxed">
              {mode === 'unclaimed' ? t.adminModal.subtitleSetup : t.adminModal.subtitleLogin}
            </p>

            {errorMsg && (
              <div className="mb-5 rounded-lg border border-red-500/40 bg-red-950/30 px-4 py-2.5 text-xs text-red-200">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs tracking-[0.12em] text-[#C9A86A] mb-1.5">
                  {t.adminModal.email}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-[#8A6D3B]/40 bg-[#090806] px-4 py-2.5 text-sm text-[#F6F2E9] focus:border-[#C9A86A] focus:outline-none"
                  placeholder="qobilov797@gmail.com"
                />
              </div>

              <div>
                <label className="block text-xs tracking-[0.12em] text-[#C9A86A] mb-1.5">
                  {t.adminModal.password}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={mode === 'unclaimed' ? 8 : 1}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-lg border border-[#8A6D3B]/40 bg-[#090806] px-4 py-2.5 pr-10 text-sm text-[#F6F2E9] focus:border-[#C9A86A] focus:outline-none"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#D8D2C7]/60 hover:text-[#F6F2E9]"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {mode === 'unclaimed' && (
                <div>
                  <label className="block text-xs tracking-[0.12em] text-[#C9A86A] mb-1.5">
                    {t.adminModal.confirmPassword}
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-lg border border-[#8A6D3B]/40 bg-[#090806] px-4 py-2.5 text-sm text-[#F6F2E9] focus:border-[#C9A86A] focus:outline-none"
                    placeholder="••••••••"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || mode === 'loading'}
                className="w-full mt-2 py-3 rounded-lg bg-[#C9A86A] text-[#090806] font-semibold text-sm tracking-wide hover:bg-[#E8D2A6] disabled:opacity-50 transition-colors"
              >
                {submitting
                  ? t.adminModal.authenticating
                  : mode === 'unclaimed'
                  ? t.adminModal.setupBtn
                  : t.adminModal.loginBtn}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
