import React, { useMemo, useState } from 'react';
import {
  Archive,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Loader2,
  MailOpen,
  Plus,
  Send,
  Trash2,
  Unplug,
  Upload,
} from 'lucide-react';
import type {
  AchievementItem,
  ContactSubmission,
  Language,
  PortfolioCMS,
  TelegramPublicStatus,
} from '../../types/portfolio';

export interface SystemModulesProps {
  activeModule: number;
  cms: PortfolioCMS;
  submissions: ContactSubmission[];
  telegram: TelegramPublicStatus;
  onUpdateCms: (next: PortfolioCMS) => void;
  onSubmissionStatus: (id: string, status: 'unread' | 'read' | 'archived') => Promise<void>;
  onSubmissionDelete: (id: string) => Promise<void>;
  onTelegramSave: (payload: {
    botToken: string;
    chatId: string;
    connected: boolean;
    notifyOnContact: boolean;
    notifyOnBooking: boolean;
  }) => Promise<void>;
  onTelegramTest: () => Promise<void>;
  onTelegramDisconnect: () => Promise<void>;
  onExportBackup: () => Promise<void>;
  onImportBackup: (file: File) => Promise<void>;
}

const inputClass =
  'w-full rounded-lg border border-[#8A6D3B]/35 bg-[#090806] px-3.5 py-2.5 text-sm text-[#F6F2E9] focus:border-[#C9A86A] focus:outline-none';
const labelClass = 'block text-xs tracking-[0.1em] text-[#C9A86A] mb-1.5';

export function AdminSystemModules({
  activeModule,
  cms,
  submissions,
  telegram,
  onUpdateCms,
  onSubmissionStatus,
  onSubmissionDelete,
  onTelegramSave,
  onTelegramTest,
  onTelegramDisconnect,
  onExportBackup,
  onImportBackup,
}: SystemModulesProps) {
  const [subFilter, setSubFilter] = useState<'all' | 'unread' | 'read' | 'archived'>('all');
  const [subSearch, setSubSearch] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const [tgTokenInput, setTgTokenInput] = useState('');
  const [tgChatInput, setTgChatInput] = useState(telegram.chatId);
  const [tgNotifyContact, setTgNotifyContact] = useState(telegram.notifyOnContact);
  const [tgNotifyBooking, setTgNotifyBooking] = useState(telegram.notifyOnBooking);
  const [tgBusy, setTgBusy] = useState(false);

  const filteredSubmissions = useMemo(() => {
    return submissions.filter((s) => {
      if (subFilter !== 'all' && s.status !== subFilter) return false;
      if (subSearch.trim()) {
        const q = subSearch.toLowerCase();
        return (
          s.name.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          s.subject.toLowerCase().includes(q) ||
          s.message.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [submissions, subFilter, subSearch]);

  // Module 11: Manage Achievements
  if (activeModule === 11) {
    const addAch = () => {
      const next: AchievementItem = {
        id: `ach-${Date.now()}`,
        titleUz: 'Yangi Yutuq',
        titleEn: 'New Honor',
        issuer: 'Awarding Body',
        year: '2026',
        descriptionUz: "Yutuq haqida qisqacha ma'lumot.",
        descriptionEn: 'Brief achievement description.',
      };
      onUpdateCms({ ...cms, achievements: [next, ...cms.achievements] });
    };

    const updateAch = (id: string, patch: Partial<AchievementItem>) => {
      onUpdateCms({
        ...cms,
        achievements: cms.achievements.map((a) => (a.id === id ? { ...a, ...patch } : a)),
      });
    };

    return (
      <div className="space-y-5">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={addAch}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C9A86A] text-[#090806] text-xs font-semibold"
          >
            <Plus className="w-4 h-4" /> Add Achievement
          </button>
        </div>

        <div className="space-y-4">
          {cms.achievements.map((ach) => (
            <div
              key={ach.id}
              className="rounded-xl border border-[#8A6D3B]/30 bg-[#14110D] p-5 space-y-4"
            >
              <div className="flex justify-between items-center gap-4">
                <h4 className="font-editorial text-xl text-[#F6F2E9]">{ach.titleEn}</h4>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateCms({
                      ...cms,
                      achievements: cms.achievements.filter((a) => a.id !== ach.id),
                    })
                  }
                  className="px-3 py-1.5 rounded-md border border-red-500/40 text-red-400 text-xs inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Title (UZ)</label>
                  <input
                    type="text"
                    value={ach.titleUz}
                    onChange={(e) => updateAch(ach.id, { titleUz: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Title (EN)</label>
                  <input
                    type="text"
                    value={ach.titleEn}
                    onChange={(e) => updateAch(ach.id, { titleEn: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Issuer / Organization</label>
                  <input
                    type="text"
                    value={ach.issuer}
                    onChange={(e) => updateAch(ach.id, { issuer: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Year</label>
                  <input
                    type="text"
                    value={ach.year}
                    onChange={(e) => updateAch(ach.id, { year: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Description (UZ)</label>
                  <textarea
                    rows={2}
                    value={ach.descriptionUz}
                    onChange={(e) => updateAch(ach.id, { descriptionUz: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Description (EN)</label>
                  <textarea
                    rows={2}
                    value={ach.descriptionEn}
                    onChange={(e) => updateAch(ach.id, { descriptionEn: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Module 12: Manage Website Texts (UZ / EN)
  if (activeModule === 12) {
    const t = cms.texts;
    const setText = (key: keyof typeof t, val: string) =>
      onUpdateCms({ ...cms, texts: { ...t, [key]: val } });

    return (
      <div className="rounded-xl border border-[#8A6D3B]/30 bg-[#14110D] p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Hero Primary CTA (UZ)</label>
            <input
              type="text"
              value={cms.hero.primaryCtaUz}
              onChange={(e) =>
                onUpdateCms({ ...cms, hero: { ...cms.hero, primaryCtaUz: e.target.value } })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Hero Primary CTA (EN)</label>
            <input
              type="text"
              value={cms.hero.primaryCtaEn}
              onChange={(e) =>
                onUpdateCms({ ...cms, hero: { ...cms.hero, primaryCtaEn: e.target.value } })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Hero Secondary CTA (UZ)</label>
            <input
              type="text"
              value={cms.hero.secondaryCtaUz}
              onChange={(e) =>
                onUpdateCms({ ...cms, hero: { ...cms.hero, secondaryCtaUz: e.target.value } })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Hero Secondary CTA (EN)</label>
            <input
              type="text"
              value={cms.hero.secondaryCtaEn}
              onChange={(e) =>
                onUpdateCms({ ...cms, hero: { ...cms.hero, secondaryCtaEn: e.target.value } })
              }
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#8A6D3B]/20">
          <div>
            <label className={labelClass}>About Section Heading (UZ)</label>
            <input
              type="text"
              value={t.aboutHeadingUz}
              onChange={(e) => setText('aboutHeadingUz', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>About Section Heading (EN)</label>
            <input
              type="text"
              value={t.aboutHeadingEn}
              onChange={(e) => setText('aboutHeadingEn', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Skills Section Heading (UZ)</label>
            <input
              type="text"
              value={t.skillsHeadingUz}
              onChange={(e) => setText('skillsHeadingUz', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Skills Section Heading (EN)</label>
            <input
              type="text"
              value={t.skillsHeadingEn}
              onChange={(e) => setText('skillsHeadingEn', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Projects Section Heading (UZ)</label>
            <input
              type="text"
              value={t.projectsHeadingUz}
              onChange={(e) => setText('projectsHeadingUz', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Projects Section Heading (EN)</label>
            <input
              type="text"
              value={t.projectsHeadingEn}
              onChange={(e) => setText('projectsHeadingEn', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Contact Section Heading (UZ)</label>
            <input
              type="text"
              value={t.contactHeadingUz}
              onChange={(e) => setText('contactHeadingUz', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Contact Section Heading (EN)</label>
            <input
              type="text"
              value={t.contactHeadingEn}
              onChange={(e) => setText('contactHeadingEn', e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#8A6D3B]/20">
          <div>
            <label className={labelClass}>Footer Tagline</label>
            <input
              type="text"
              value={t.footerTagline}
              onChange={(e) => setText('footerTagline', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Footer Copyright</label>
            <input
              type="text"
              value={t.footerCopyright}
              onChange={(e) => setText('footerCopyright', e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
      </div>
    );
  }

  // Module 13: Change Colors & Themes
  if (activeModule === 13) {
    const th = cms.theme;
    const setColor = (key: keyof typeof th, val: string) =>
      onUpdateCms({ ...cms, theme: { ...th, [key]: val } });

    const presets = [
      {
        name: '24K Classic Gold (Default)',
        theme: {
          bgPrimary: '#090806',
          bgSurface: '#14110D',
          bgElevated: '#1C1712',
          accentBronze: '#8A6D3B',
          accentGold: '#C9A86A',
          accentGoldLight: '#E8D2A6',
          textSecondary: '#D8D2C7',
          textPrimary: '#F6F2E9',
          borderRadius: 'classic' as const,
        },
      },
      {
        name: 'Imperial Bronze & Espresso',
        theme: {
          bgPrimary: '#0B0907',
          bgSurface: '#18130E',
          bgElevated: '#221B13',
          accentBronze: '#9C7A42',
          accentGold: '#D4B06E',
          accentGoldLight: '#F0DCB3',
          textSecondary: '#DCD5C9',
          textPrimary: '#FAF6EE',
          borderRadius: 'sharp' as const,
        },
      },
    ];

    return (
      <div className="rounded-xl border border-[#8A6D3B]/30 bg-[#14110D] p-6 space-y-6">
        <div className="flex flex-wrap gap-3">
          {presets.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => onUpdateCms({ ...cms, theme: p.theme })}
              className="px-4 py-2 rounded-lg border border-[#C9A86A]/45 bg-[#090806] text-xs font-medium text-[#E8D2A6] hover:border-[#C9A86A]"
            >
              Apply Preset: {p.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {(
            [
              ['bgPrimary', 'Primary Obsidian'],
              ['bgSurface', 'Surface Espresso'],
              ['bgElevated', 'Elevated Bronze'],
              ['accentBronze', 'Metallic Bronze'],
              ['accentGold', '24K Primary Gold'],
              ['accentGoldLight', 'Champagne Gold'],
              ['textPrimary', 'Warm Ivory Text'],
              ['textSecondary', 'Platinum Text'],
            ] as const
          ).map(([key, label]) => (
            <div key={key} className="rounded-lg border border-[#8A6D3B]/25 bg-[#090806] p-3">
              <label className={labelClass}>{label}</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={th[key]}
                  onChange={(e) => setColor(key, e.target.value)}
                  className="w-10 h-9 rounded border border-[#8A6D3B]/40 bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  value={th[key]}
                  onChange={(e) => setColor(key, e.target.value)}
                  className="flex-1 bg-transparent text-xs text-[#F6F2E9] font-mono focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>

        <div>
          <label className={labelClass}>Surface Corner Radius Style</label>
          <div className="flex gap-3">
            {(['sharp', 'classic', 'soft'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() =>
                  onUpdateCms({ ...cms, theme: { ...cms.theme, borderRadius: r } })
                }
                className={`px-4 py-2 rounded-lg text-xs font-medium capitalize border ${
                  th.borderRadius === r
                    ? 'bg-[#C9A86A] text-[#090806] border-[#C9A86A]'
                    : 'bg-[#090806] text-[#D8D2C7] border-[#8A6D3B]/35'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Module 14: Manage Homepage Sections (Visibility & Order)
  if (activeModule === 14) {
    const sorted = [...cms.sections].sort((a, b) => a.order - b.order);

    const move = (idx: number, dir: -1 | 1) => {
      const targetIdx = idx + dir;
      if (targetIdx < 0 || targetIdx >= sorted.length) return;
      const copy = [...sorted];
      const temp = copy[idx];
      copy[idx] = copy[targetIdx];
      copy[targetIdx] = temp;
      const reindexed = copy.map((sec, i) => ({ ...sec, order: i + 1 }));
      onUpdateCms({ ...cms, sections: reindexed });
    };

    const toggleVis = (id: string) => {
      onUpdateCms({
        ...cms,
        sections: cms.sections.map((s) =>
          s.id === id ? { ...s, visible: !s.visible } : s
        ),
      });
    };

    return (
      <div className="rounded-xl border border-[#8A6D3B]/30 bg-[#14110D] p-6 space-y-3">
        {sorted.map((sec, idx) => (
          <div
            key={sec.id}
            className="flex items-center justify-between gap-4 rounded-lg border border-[#8A6D3B]/25 bg-[#090806] px-4 py-3"
          >
            <div>
              <p className="text-sm font-medium text-[#F6F2E9]">
                <span className="tabular-nums text-[#C9A86A] mr-2">0{idx + 1}.</span>
                {sec.labelEn} / {sec.labelUz}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => move(idx, -1)}
                className="p-2 rounded border border-[#8A6D3B]/35 text-[#D8D2C7] disabled:opacity-30 hover:border-[#C9A86A]"
                aria-label="Move up"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={idx === sorted.length - 1}
                onClick={() => move(idx, 1)}
                className="p-2 rounded border border-[#8A6D3B]/35 text-[#D8D2C7] disabled:opacity-30 hover:border-[#C9A86A]"
                aria-label="Move down"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={sec.key === 'hero'}
                onClick={() => toggleVis(sec.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium border ${
                  sec.visible
                    ? 'border-[#C9A86A]/50 bg-[#1C1712] text-[#E8D2A6]'
                    : 'border-[#8A6D3B]/25 bg-transparent text-[#D8D2C7]/50'
                }`}
              >
                {sec.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>{sec.visible ? 'Visible' : 'Hidden'}</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Module 15: Control Animations
  if (activeModule === 15) {
    const anim = cms.animations;
    const setAnim = (patch: Partial<typeof anim>) =>
      onUpdateCms({ ...cms, animations: { ...anim, ...patch } });

    return (
      <div className="rounded-xl border border-[#8A6D3B]/30 bg-[#14110D] p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {(
            [
              ['enabled', 'Master Motion Engine'],
              ['smoothScroll', 'Lenis Smooth Scrolling'],
              ['customCursor', 'Custom Magnetic Gold Cursor'],
              ['particlesEnabled', '3D Floating Gold Particles'],
              ['preloaderEnabled', 'Cinematic JQ Preloader'],
              ['respectReducedMotion', 'Honor OS prefers-reduced-motion'],
            ] as const
          ).map(([key, label]) => (
            <label
              key={key}
              className="flex items-center justify-between gap-4 rounded-lg border border-[#8A6D3B]/25 bg-[#090806] px-4 py-3.5 cursor-pointer"
            >
              <span className="text-sm text-[#F6F2E9]">{label}</span>
              <input
                type="checkbox"
                checked={anim[key]}
                onChange={(e) => setAnim({ [key]: e.target.checked })}
                className="accent-[#C9A86A] w-4 h-4"
              />
            </label>
          ))}
        </div>

        <div>
          <label className={labelClass}>Motion Choreography Intensity</label>
          <div className="flex gap-3">
            {(['subtle', 'cinematic', 'high'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setAnim({ intensity: lvl })}
                className={`px-4 py-2 rounded-lg text-xs font-medium capitalize border ${
                  anim.intensity === lvl
                    ? 'bg-[#C9A86A] text-[#090806] border-[#C9A86A]'
                    : 'bg-[#090806] text-[#D8D2C7] border-[#8A6D3B]/35'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Module 16: Manage Contact Form Submissions
  if (activeModule === 16) {
    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1.5 bg-[#14110D] p-1 rounded-lg border border-[#8A6D3B]/25">
            {(['all', 'unread', 'read', 'archived'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setSubFilter(st)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize ${
                  subFilter === st
                    ? 'bg-[#C9A86A] text-[#090806]'
                    : 'text-[#D8D2C7] hover:text-[#F6F2E9]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <input
            type="search"
            value={subSearch}
            onChange={(e) => setSubSearch(e.target.value)}
            placeholder="Search submissions..."
            className="sm:w-64 rounded-lg border border-[#8A6D3B]/35 bg-[#14110D] px-3.5 py-2 text-xs text-[#F6F2E9] focus:border-[#C9A86A] focus:outline-none"
          />
        </div>

        {filteredSubmissions.length === 0 ? (
          <div className="rounded-xl border border-[#8A6D3B]/25 bg-[#14110D] p-10 text-center text-sm text-[#D8D2C7]/70">
            No contact form submissions match the current filter.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredSubmissions.map((sub) => (
              <div
                key={sub.id}
                className="rounded-xl border border-[#8A6D3B]/30 bg-[#14110D] p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h4 className="font-semibold text-base text-[#F6F2E9]">{sub.name}</h4>
                      <span className="text-xs text-[#C9A86A] uppercase tracking-wider">
                        · {sub.status}
                      </span>
                      {sub.telegramSent && (
                        <span className="text-xs text-emerald-400">· Telegram Sent</span>
                      )}
                    </div>
                    <p className="text-xs text-[#D8D2C7]/75 mt-0.5">
                      {sub.email} {sub.phone ? `· ${sub.phone}` : ''} ·{' '}
                      <span className="tabular-nums">
                        {new Date(sub.createdAt).toLocaleString()}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {sub.status !== 'read' && (
                      <button
                        type="button"
                        onClick={() => onSubmissionStatus(sub.id, 'read')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#8A6D3B]/40 text-xs text-[#E8D2A6] hover:border-[#C9A86A]"
                      >
                        <MailOpen className="w-3.5 h-3.5" /> Mark Read
                      </button>
                    )}
                    {sub.status !== 'archived' && (
                      <button
                        type="button"
                        onClick={() => onSubmissionStatus(sub.id, 'archived')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#8A6D3B]/40 text-xs text-[#D8D2C7] hover:border-[#C9A86A]"
                      >
                        <Archive className="w-3.5 h-3.5" /> Archive
                      </button>
                    )}

                    {pendingDeleteId === sub.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={async () => {
                            await onSubmissionDelete(sub.id);
                            setPendingDeleteId(null);
                          }}
                          className="px-2.5 py-1.5 rounded bg-red-600 text-white text-xs font-medium"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDeleteId(null)}
                          className="px-2.5 py-1.5 rounded border border-[#8A6D3B]/35 text-xs text-[#D8D2C7]"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPendingDeleteId(sub.id)}
                        className="p-1.5 rounded border border-red-500/40 text-red-400 hover:bg-red-950/30"
                        aria-label="Delete submission"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {sub.subject && (
                  <p className="text-xs font-medium text-[#E8D2A6]">Subject: {sub.subject}</p>
                )}
                <p className="text-sm text-[#D8D2C7] leading-relaxed whitespace-pre-wrap">
                  {sub.message}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Module 17: Manage Telegram Bot Integration
  if (activeModule === 17) {
    return (
      <div className="rounded-xl border border-[#8A6D3B]/30 bg-[#14110D] p-6 space-y-6">
        {/* Connection Status Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#8A6D3B]/25">
          <div>
            <h3 className="font-editorial text-2xl text-[#F6F2E9]">
              Telegram Bot Real-Time Pipeline
            </h3>
            <p className="text-xs text-[#D8D2C7]/75 mt-1">
              Tokens are stored strictly server-side and never bundled into frontend code.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md border border-[#8A6D3B]/40 bg-[#090806] text-xs font-semibold">
            <span
              className={`w-2 h-2 rounded-full ${
                telegram.connected ? 'bg-emerald-400' : 'bg-amber-500'
              }`}
            />
            <span className={telegram.connected ? 'text-emerald-300' : 'text-amber-300'}>
              {telegram.connected ? 'Connected & Active' : 'Not Connected'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>
              Telegram Bot Token {telegram.hasToken ? `(Current: ${telegram.maskedToken})` : ''}
            </label>
            <input
              type="password"
              value={tgTokenInput}
              onChange={(e) => setTgTokenInput(e.target.value)}
              placeholder={
                telegram.hasToken
                  ? 'Leave blank to keep existing server token'
                  : '1234567890:AAH...'
              }
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Telegram Chat ID</label>
            <input
              type="text"
              value={tgChatInput}
              onChange={(e) => setTgChatInput(e.target.value)}
              placeholder="e.g. 987654321 or -100..."
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex items-center justify-between gap-4 rounded-lg border border-[#8A6D3B]/25 bg-[#090806] px-4 py-3 cursor-pointer">
            <span className="text-sm text-[#F6F2E9]">Notify on Contact Form Submission</span>
            <input
              type="checkbox"
              checked={tgNotifyContact}
              onChange={(e) => setTgNotifyContact(e.target.checked)}
              className="accent-[#C9A86A] w-4 h-4"
            />
          </label>
          <label className="flex items-center justify-between gap-4 rounded-lg border border-[#8A6D3B]/25 bg-[#090806] px-4 py-3 cursor-pointer">
            <span className="text-sm text-[#F6F2E9]">Notify on High-Priority Inquiries</span>
            <input
              type="checkbox"
              checked={tgNotifyBooking}
              onChange={(e) => setTgNotifyBooking(e.target.checked)}
              className="accent-[#C9A86A] w-4 h-4"
            />
          </label>
        </div>

        {telegram.lastTestedAt && (
          <div className="rounded-lg border border-[#8A6D3B]/25 bg-[#090806] px-4 py-3 text-xs flex items-center justify-between gap-4">
            <span className="text-[#D8D2C7]">
              Last test: <span className="text-[#F6F2E9]">{telegram.lastTestMessage}</span>
            </span>
            <span className="tabular-nums text-[#8A6D3B]">
              {new Date(telegram.lastTestedAt).toLocaleString()}
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            disabled={tgBusy}
            onClick={async () => {
              setTgBusy(true);
              await onTelegramSave({
                botToken: tgTokenInput,
                chatId: tgChatInput,
                connected: true,
                notifyOnContact: tgNotifyContact,
                notifyOnBooking: tgNotifyBooking,
              });
              setTgTokenInput('');
              setTgBusy(false);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C9A86A] text-[#090806] text-xs font-semibold hover:bg-[#E8D2A6] disabled:opacity-50"
          >
            {tgBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
            <span>Save & Connect Bot</span>
          </button>

          <button
            type="button"
            disabled={tgBusy}
            onClick={async () => {
              setTgBusy(true);
              await onTelegramTest();
              setTgBusy(false);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#C9A86A]/50 bg-[#090806] text-xs font-semibold text-[#E8D2A6] hover:border-[#C9A86A] disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>Test Connection</span>
          </button>

          {telegram.connected && (
            <button
              type="button"
              disabled={tgBusy}
              onClick={async () => {
                setTgBusy(true);
                await onTelegramDisconnect();
                setTgChatInput('');
                setTgTokenInput('');
                setTgBusy(false);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-red-500/40 text-xs font-medium text-red-400 hover:bg-red-950/30 disabled:opacity-50"
            >
              <Unplug className="w-4 h-4" />
              <span>Disconnect</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  // Module 18: SEO Settings
  if (activeModule === 18) {
    const seo = cms.seo;
    const setSeo = (patch: Partial<typeof seo>) =>
      onUpdateCms({ ...cms, seo: { ...seo, ...patch } });

    return (
      <div className="rounded-xl border border-[#8A6D3B]/30 bg-[#14110D] p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>Meta Page Title</label>
            <input
              type="text"
              value={seo.metaTitle}
              onChange={(e) => setSeo({ metaTitle: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>OpenGraph Title</label>
            <input
              type="text"
              value={seo.ogTitle}
              onChange={(e) => setSeo({ ogTitle: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>
        <div>
          <label className={labelClass}>Meta Description</label>
          <textarea
            rows={3}
            value={seo.metaDescription}
            onChange={(e) => setSeo({ metaDescription: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>OpenGraph Description</label>
          <textarea
            rows={2}
            value={seo.ogDescription}
            onChange={(e) => setSeo({ ogDescription: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>SEO Keywords</label>
            <input
              type="text"
              value={seo.keywords}
              onChange={(e) => setSeo({ keywords: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Canonical URL</label>
            <input
              type="url"
              value={seo.canonicalUrl}
              onChange={(e) => setSeo({ canonicalUrl: e.target.value })}
              placeholder="https://javohirqobilov.uz"
              className={inputClass}
            />
          </div>
        </div>
      </div>
    );
  }

  // Module 19: Website Settings
  if (activeModule === 19) {
    const s = cms.siteSettings;
    const setSite = (patch: Partial<typeof s>) =>
      onUpdateCms({ ...cms, siteSettings: { ...s, ...patch } });

    return (
      <div className="rounded-xl border border-[#8A6D3B]/30 bg-[#14110D] p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>Default Public Language</label>
            <select
              value={s.defaultLanguage}
              onChange={(e) => setSite({ defaultLanguage: e.target.value as Language })}
              className={inputClass}
            >
              <option value="uz">O&apos;zbekcha (UZ)</option>
              <option value="en">English (EN)</option>
            </select>
          </div>
          <label className="flex items-center justify-between gap-4 rounded-lg border border-[#8A6D3B]/25 bg-[#090806] px-4 py-3 cursor-pointer mt-5 sm:mt-0">
            <span className="text-sm text-[#F6F2E9]">Enable Portfolio Analytics</span>
            <input
              type="checkbox"
              checked={s.analyticsTracking}
              onChange={(e) => setSite({ analyticsTracking: e.target.checked })}
              className="accent-[#C9A86A] w-4 h-4"
            />
          </label>
        </div>

        <div className="pt-4 border-t border-[#8A6D3B]/20 space-y-4">
          <label className="flex items-center justify-between gap-4 rounded-lg border border-[#8A6D3B]/35 bg-[#090806] px-4 py-3.5 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-[#F6F2E9]">Maintenance Mode</p>
              <p className="text-xs text-[#D8D2C7]/70">
                Displays a luxury maintenance notice to public visitors while Admin remains accessible.
              </p>
            </div>
            <input
              type="checkbox"
              checked={s.maintenanceMode}
              onChange={(e) => setSite({ maintenanceMode: e.target.checked })}
              className="accent-[#C9A86A] w-4 h-4"
            />
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Maintenance Message (UZ)</label>
              <input
                type="text"
                value={s.maintenanceMessageUz}
                onChange={(e) => setSite({ maintenanceMessageUz: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Maintenance Message (EN)</label>
              <input
                type="text"
                value={s.maintenanceMessageEn}
                onChange={(e) => setSite({ maintenanceMessageEn: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Module 20: Backup and Export Data
  if (activeModule === 20) {
    return (
      <div className="rounded-xl border border-[#8A6D3B]/30 bg-[#14110D] p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-xl border border-[#8A6D3B]/25 bg-[#090806] p-6 space-y-4">
            <h4 className="font-editorial text-2xl text-[#F6F2E9]">Export Full JSON Snapshot</h4>
            <p className="text-sm text-[#D8D2C7]/80 leading-relaxed">
              Download a complete portable backup of your portfolio CMS, bilingual content, projects, skills, submissions, and analytics.
            </p>
            <button
              type="button"
              onClick={onExportBackup}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C9A86A] text-[#090806] text-xs font-semibold hover:bg-[#E8D2A6]"
            >
              <Download className="w-4 h-4" />
              <span>Download JSON Backup</span>
            </button>
          </div>

          <div className="rounded-xl border border-[#8A6D3B]/25 bg-[#090806] p-6 space-y-4">
            <h4 className="font-editorial text-2xl text-[#F6F2E9]">Restore from JSON Snapshot</h4>
            <p className="text-sm text-[#D8D2C7]/80 leading-relaxed">
              Restore a previously exported JSON backup file. All live portfolio data will update immediately.
            </p>
            <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#C9A86A]/50 bg-[#14110D] text-xs font-semibold text-[#E8D2A6] cursor-pointer hover:border-[#C9A86A]">
              <Upload className="w-4 h-4" />
              <span>Select Backup JSON File</span>
              <input
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onImportBackup(file);
                  e.target.value = '';
                }}
              />
            </label>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
