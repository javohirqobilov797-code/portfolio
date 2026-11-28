import React, { useState } from 'react';
import { Plus, Trash2, Upload, Eye, MousePointerClick, Inbox, Layers } from 'lucide-react';
import type {
  AnalyticsData,
  ContactSubmission,
  ExperienceItem,
  PortfolioCMS,
  ProjectItem,
  SkillCategory,
  SkillItem,
} from '../../types/portfolio';

export interface CoreModulesProps {
  activeModule: number;
  cms: PortfolioCMS;
  analytics: AnalyticsData;
  submissions: ContactSubmission[];
  onUpdateCms: (next: PortfolioCMS) => void;
  onUploadImage: (file: File) => Promise<string | null>;
}

const SKILL_CATEGORIES: SkillCategory[] = [
  'Frontend Development',
  'Backend Development',
  'UI/UX Design',
  'Creative Development',
  'AI & Automation',
  'Digital Technologies',
];

const SKILL_ICONS = [
  'Code2',
  'Layers',
  'Server',
  'ShieldCheck',
  'PenTool',
  'Compass',
  'Box',
  'Sparkles',
  'Cpu',
  'Send',
  'Globe',
  'Gauge',
];

const inputClass =
  'w-full rounded-lg border border-[#8A6D3B]/35 bg-[#090806] px-3.5 py-2.5 text-sm text-[#F6F2E9] focus:border-[#C9A86A] focus:outline-none';
const labelClass = 'block text-xs tracking-[0.1em] text-[#C9A86A] mb-1.5';

export function AdminCoreModules({
  activeModule,
  cms,
  analytics,
  submissions,
  onUpdateCms,
  onUploadImage,
}: CoreModulesProps) {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    cms.projects[0]?.id || ''
  );
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    onSuccess: (url: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const url = await onUploadImage(file);
    setUploading(false);
    if (url) onSuccess(url);
    e.target.value = '';
  };

  // Module 1: Overview & Analytics
  if (activeModule === 1) {
    const unreadCount = submissions.filter((s) => s.status === 'unread').length;
    const totalClicks = Object.values(analytics.projectClicks).reduce((acc, v) => acc + v, 0);
    const maxDaily = Math.max(...analytics.dailyViews.map((d) => d.views), 1);

    return (
      <div className="space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="rounded-xl border border-[#8A6D3B]/30 bg-[#14110D] p-5">
            <div className="flex items-center justify-between text-[#C9A86A] mb-2">
              <span className="text-xs tracking-[0.12em]">Total Views</span>
              <Eye className="w-4 h-4" />
            </div>
            <p className="font-editorial text-4xl text-[#F6F2E9] tabular-nums">
              {analytics.totalViews}
            </p>
            <p className="text-xs text-[#D8D2C7]/70 mt-1 tabular-nums">
              {analytics.uniqueVisitors} unique sessions
            </p>
          </div>

          <div className="rounded-xl border border-[#8A6D3B]/30 bg-[#14110D] p-5">
            <div className="flex items-center justify-between text-[#C9A86A] mb-2">
              <span className="text-xs tracking-[0.12em]">Project Clicks</span>
              <MousePointerClick className="w-4 h-4" />
            </div>
            <p className="font-editorial text-4xl text-[#F6F2E9] tabular-nums">{totalClicks}</p>
            <p className="text-xs text-[#D8D2C7]/70 mt-1 tabular-nums">
              Across {cms.projects.length} projects
            </p>
          </div>

          <div className="rounded-xl border border-[#8A6D3B]/30 bg-[#14110D] p-5">
            <div className="flex items-center justify-between text-[#C9A86A] mb-2">
              <span className="text-xs tracking-[0.12em]">Inbox Messages</span>
              <Inbox className="w-4 h-4" />
            </div>
            <p className="font-editorial text-4xl text-[#F6F2E9] tabular-nums">
              {submissions.length}
            </p>
            <p className="text-xs text-[#E8D2A6] mt-1 tabular-nums">{unreadCount} unread</p>
          </div>

          <div className="rounded-xl border border-[#8A6D3B]/30 bg-[#14110D] p-5">
            <div className="flex items-center justify-between text-[#C9A86A] mb-2">
              <span className="text-xs tracking-[0.12em]">Published Modules</span>
              <Layers className="w-4 h-4" />
            </div>
            <p className="font-editorial text-4xl text-[#F6F2E9] tabular-nums">
              {cms.skills.length}
            </p>
            <p className="text-xs text-[#D8D2C7]/70 mt-1">Active skill entries</p>
          </div>
        </div>

        {/* 7-Day Traffic Bar Chart */}
        <div className="rounded-xl border border-[#8A6D3B]/30 bg-[#14110D] p-6">
          <h3 className="font-editorial text-2xl text-[#F6F2E9] mb-6">
            Recent Portfolio Traffic
          </h3>
          <div className="flex items-end gap-3 h-44 pt-4">
            {analytics.dailyViews.map((day) => {
              const pct = Math.max(8, Math.round((day.views / maxDaily) * 100));
              return (
                <div key={day.date} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="tabular-nums text-[11px] text-[#E8D2A6]">{day.views}</span>
                  <div className="w-full max-w-[44px] bg-[#090806] rounded-t-md border border-[#8A6D3B]/25 h-32 flex items-end overflow-hidden">
                    <div
                      className="w-full bg-gradient-to-t from-[#8A6D3B] to-[#E8D2A6] rounded-t-sm transition-all duration-300"
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span className="tabular-nums text-[10px] text-[#D8D2C7]/65">
                    {day.date.slice(5)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Events */}
        <div className="rounded-xl border border-[#8A6D3B]/30 bg-[#14110D] p-6">
          <h3 className="font-editorial text-2xl text-[#F6F2E9] mb-4">Recent Activity</h3>
          <div className="divide-y divide-[#8A6D3B]/20">
            {analytics.recentEvents.slice(0, 8).map((ev) => (
              <div key={ev.id} className="py-3 flex items-center justify-between gap-4 text-xs sm:text-sm">
                <span className="text-[#F6F2E9]">{ev.label}</span>
                <span className="tabular-nums text-[#D8D2C7]/60 shrink-0">
                  {new Date(ev.timestamp).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Module 2: Edit Personal Information
  if (activeModule === 2) {
    const p = cms.profile;
    const updateProfile = (patch: Partial<typeof p>) =>
      onUpdateCms({ ...cms, profile: { ...p, ...patch } });

    return (
      <div className="space-y-6 rounded-xl border border-[#8A6D3B]/30 bg-[#14110D] p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>Full Name</label>
            <input
              type="text"
              value={p.fullName}
              onChange={(e) => updateProfile({ fullName: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Years of Experience</label>
            <input
              type="number"
              min={0}
              max={60}
              value={p.experienceYears}
              onChange={(e) => updateProfile({ experienceYears: Number(e.target.value) || 0 })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Professional Title (UZ)</label>
            <input
              type="text"
              value={p.titleUz}
              onChange={(e) => updateProfile({ titleUz: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Professional Title (EN)</label>
            <input
              type="text"
              value={p.titleEn}
              onChange={(e) => updateProfile({ titleEn: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Location (UZ)</label>
            <input
              type="text"
              value={p.locationUz}
              onChange={(e) => updateProfile({ locationUz: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Location (EN)</label>
            <input
              type="text"
              value={p.locationEn}
              onChange={(e) => updateProfile({ locationEn: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Availability Status (UZ)</label>
            <input
              type="text"
              value={p.availabilityUz}
              onChange={(e) => updateProfile({ availabilityUz: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Availability Status (EN)</label>
            <input
              type="text"
              value={p.availabilityEn}
              onChange={(e) => updateProfile({ availabilityEn: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Projects Completed Counter</label>
            <input
              type="number"
              min={0}
              value={p.projectsCompleted}
              onChange={(e) => updateProfile({ projectsCompleted: Number(e.target.value) || 0 })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Client Satisfaction (%)</label>
            <input
              type="number"
              min={0}
              max={100}
              value={p.clientSatisfaction}
              onChange={(e) => updateProfile({ clientSatisfaction: Number(e.target.value) || 0 })}
              className={inputClass}
            />
          </div>
        </div>

        {/* Languages Editor */}
        <div className="pt-4 border-t border-[#8A6D3B]/25">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-editorial text-xl text-[#F6F2E9]">Languages</h4>
            <button
              type="button"
              onClick={() =>
                updateProfile({
                  languages: [
                    ...p.languages,
                    {
                      id: `lang-${Date.now()}`,
                      nameUz: 'Yangi til',
                      nameEn: 'New Language',
                      levelUz: 'Daraja',
                      levelEn: 'Level',
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#C9A86A] text-[#090806] text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" /> Add Language
            </button>
          </div>
          <div className="space-y-3">
            {p.languages.map((langItem, idx) => (
              <div
                key={langItem.id}
                className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-center rounded-lg border border-[#8A6D3B]/25 bg-[#090806] p-3"
              >
                <input
                  type="text"
                  value={langItem.nameUz}
                  onChange={(e) => {
                    const next = [...p.languages];
                    next[idx] = { ...langItem, nameUz: e.target.value };
                    updateProfile({ languages: next });
                  }}
                  placeholder="Name (UZ)"
                  className={inputClass}
                />
                <input
                  type="text"
                  value={langItem.nameEn}
                  onChange={(e) => {
                    const next = [...p.languages];
                    next[idx] = { ...langItem, nameEn: e.target.value };
                    updateProfile({ languages: next });
                  }}
                  placeholder="Name (EN)"
                  className={inputClass}
                />
                <input
                  type="text"
                  value={langItem.levelUz}
                  onChange={(e) => {
                    const next = [...p.languages];
                    next[idx] = { ...langItem, levelUz: e.target.value };
                    updateProfile({ languages: next });
                  }}
                  placeholder="Level (UZ)"
                  className={inputClass}
                />
                <input
                  type="text"
                  value={langItem.levelEn}
                  onChange={(e) => {
                    const next = [...p.languages];
                    next[idx] = { ...langItem, levelEn: e.target.value };
                    updateProfile({ languages: next });
                  }}
                  placeholder="Level (EN)"
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() =>
                    updateProfile({
                      languages: p.languages.filter((l) => l.id !== langItem.id),
                    })
                  }
                  className="px-3 py-2 rounded-md border border-red-500/35 text-red-400 hover:bg-red-950/30 text-xs inline-flex items-center justify-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Module 3: Upload and Change Profile Photo
  if (activeModule === 3) {
    return (
      <div className="rounded-xl border border-[#8A6D3B]/30 bg-[#14110D] p-6 space-y-6">
        <div className="flex flex-col sm:flex-row items-start gap-8">
          <div className="w-48 h-48 rounded-xl overflow-hidden border border-[#C9A86A]/45 bg-[#090806] shrink-0">
            <img
              src={cms.profile.photoUrl}
              alt={cms.profile.fullName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          </div>

          <div className="flex-1 space-y-4 w-full">
            <div>
              <label className={labelClass}>Upload New Profile Photo (PNG, JPG, WEBP up to 3 MB)</label>
              <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C9A86A] text-[#090806] text-xs font-semibold cursor-pointer hover:bg-[#E8D2A6] transition-colors">
                <Upload className="w-4 h-4" />
                <span>{uploading ? 'Uploading...' : 'Choose Image File'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) =>
                    handleFileUpload(e, (url) =>
                      onUpdateCms({ ...cms, profile: { ...cms.profile, photoUrl: url } })
                    )
                  }
                />
              </label>
            </div>

            <div>
              <label className={labelClass}>Or Image Path / Direct URL</label>
              <input
                type="text"
                value={cms.profile.photoUrl}
                onChange={(e) =>
                  onUpdateCms({
                    ...cms,
                    profile: { ...cms.profile, photoUrl: e.target.value },
                  })
                }
                className={inputClass}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Module 4: Edit Biography & Hero Intro
  if (activeModule === 4) {
    return (
      <div className="rounded-xl border border-[#8A6D3B]/30 bg-[#14110D] p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>Hero Main Heading</label>
            <input
              type="text"
              value={cms.hero.heading}
              onChange={(e) =>
                onUpdateCms({ ...cms, hero: { ...cms.hero, heading: e.target.value } })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Hero Subtitle</label>
            <input
              type="text"
              value={cms.hero.subtitle}
              onChange={(e) =>
                onUpdateCms({ ...cms, hero: { ...cms.hero, subtitle: e.target.value } })
              }
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>Hero Description (UZ)</label>
            <textarea
              rows={3}
              value={cms.hero.descriptionUz}
              onChange={(e) =>
                onUpdateCms({ ...cms, hero: { ...cms.hero, descriptionUz: e.target.value } })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Hero Description (EN)</label>
            <textarea
              rows={3}
              value={cms.hero.descriptionEn}
              onChange={(e) =>
                onUpdateCms({ ...cms, hero: { ...cms.hero, descriptionEn: e.target.value } })
              }
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-[#8A6D3B]/20">
          <div>
            <label className={labelClass}>About Biography (UZ)</label>
            <textarea
              rows={6}
              value={cms.profile.bioUz}
              onChange={(e) =>
                onUpdateCms({ ...cms, profile: { ...cms.profile, bioUz: e.target.value } })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>About Biography (EN)</label>
            <textarea
              rows={6}
              value={cms.profile.bioEn}
              onChange={(e) =>
                onUpdateCms({ ...cms, profile: { ...cms.profile, bioEn: e.target.value } })
              }
              className={inputClass}
            />
          </div>
        </div>
      </div>
    );
  }

  // Module 5: Add / Edit / Delete Skills
  if (activeModule === 5) {
    const addSkill = () => {
      const next: SkillItem = {
        id: `skill-${Date.now()}`,
        name: 'New Technology',
        category: 'Frontend Development',
        level: 90,
        icon: 'Code2',
        descriptionUz: "Yangi texnologiya tavsifi.",
        descriptionEn: 'Description of this skill.',
      };
      onUpdateCms({ ...cms, skills: [next, ...cms.skills] });
    };

    const updateSkill = (id: string, patch: Partial<SkillItem>) => {
      onUpdateCms({
        ...cms,
        skills: cms.skills.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      });
    };

    const deleteSkill = (id: string) => {
      onUpdateCms({
        ...cms,
        skills: cms.skills.filter((s) => s.id !== id),
      });
    };

    return (
      <div className="space-y-5">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={addSkill}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C9A86A] text-[#090806] text-xs font-semibold hover:bg-[#E8D2A6]"
          >
            <Plus className="w-4 h-4" /> Add New Skill
          </button>
        </div>

        <div className="space-y-4">
          {cms.skills.map((skill) => (
            <div
              key={skill.id}
              className="rounded-xl border border-[#8A6D3B]/30 bg-[#14110D] p-5 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className={labelClass}>Skill Name</label>
                  <input
                    type="text"
                    value={skill.name}
                    onChange={(e) => updateSkill(skill.id, { name: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Category</label>
                  <select
                    value={skill.category}
                    onChange={(e) =>
                      updateSkill(skill.id, { category: e.target.value as SkillCategory })
                    }
                    className={inputClass}
                  >
                    {SKILL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Icon</label>
                  <select
                    value={skill.icon}
                    onChange={(e) => updateSkill(skill.id, { icon: e.target.value })}
                    className={inputClass}
                  >
                    {SKILL_ICONS.map((ic) => (
                      <option key={ic} value={ic}>
                        {ic}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Proficiency ({skill.level}%)</label>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={skill.level}
                    onChange={(e) => updateSkill(skill.id, { level: Number(e.target.value) })}
                    className="w-full accent-[#C9A86A] mt-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Description (UZ)</label>
                  <input
                    type="text"
                    value={skill.descriptionUz}
                    onChange={(e) => updateSkill(skill.id, { descriptionUz: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div className="flex items-end gap-3">
                  <div className="flex-1">
                    <label className={labelClass}>Description (EN)</label>
                    <input
                      type="text"
                      value={skill.descriptionEn}
                      onChange={(e) => updateSkill(skill.id, { descriptionEn: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteSkill(skill.id)}
                    className="px-3 py-2.5 rounded-lg border border-red-500/40 text-red-400 hover:bg-red-950/30 text-xs shrink-0"
                    aria-label="Delete skill"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Module 6: Add / Edit / Delete Projects
  if (activeModule === 6) {
    const addProject = () => {
      const next: ProjectItem = {
        id: `proj-${Date.now()}`,
        titleUz: 'Yangi Loyiha',
        titleEn: 'New Flagship Project',
        descriptionUz: "Loyiha haqida batafsil ma'lumot.",
        descriptionEn: 'Detailed description of this project.',
        category: 'Creative Web',
        techStack: ['React', 'TypeScript', 'Tailwind CSS'],
        imageUrl: '/src/assets/images/project_salamander_1795860310405.jpg',
        galleryImages: ['/src/assets/images/project_salamander_1795860310405.jpg'],
        liveUrl: 'https://aesthetic-salamander-b29ac2.netlify.app',
        githubUrl: 'https://github.com/javohirqobilov797-code',
        featured: false,
        year: '2026',
        order: cms.projects.length + 1,
      };
      onUpdateCms({ ...cms, projects: [next, ...cms.projects] });
    };

    const updateProject = (id: string, patch: Partial<ProjectItem>) => {
      onUpdateCms({
        ...cms,
        projects: cms.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      });
    };

    return (
      <div className="space-y-5">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={addProject}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C9A86A] text-[#090806] text-xs font-semibold hover:bg-[#E8D2A6]"
          >
            <Plus className="w-4 h-4" /> Add Project
          </button>
        </div>

        <div className="space-y-5">
          {cms.projects.map((proj) => (
            <div
              key={proj.id}
              className="rounded-xl border border-[#8A6D3B]/30 bg-[#14110D] p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-4 border-b border-[#8A6D3B]/20 pb-3">
                <h4 className="font-editorial text-2xl text-[#F6F2E9]">{proj.titleEn}</h4>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateCms({
                      ...cms,
                      projects: cms.projects.filter((p) => p.id !== proj.id),
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-red-500/40 text-red-400 hover:bg-red-950/30 text-xs"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Title (UZ)</label>
                  <input
                    type="text"
                    value={proj.titleUz}
                    onChange={(e) => updateProject(proj.id, { titleUz: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Title (EN)</label>
                  <input
                    type="text"
                    value={proj.titleEn}
                    onChange={(e) => updateProject(proj.id, { titleEn: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Description (UZ)</label>
                  <textarea
                    rows={3}
                    value={proj.descriptionUz}
                    onChange={(e) => updateProject(proj.id, { descriptionUz: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Description (EN)</label>
                  <textarea
                    rows={3}
                    value={proj.descriptionEn}
                    onChange={(e) => updateProject(proj.id, { descriptionEn: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className={labelClass}>Category</label>
                  <input
                    type="text"
                    value={proj.category}
                    onChange={(e) => updateProject(proj.id, { category: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Year</label>
                  <input
                    type="text"
                    value={proj.year}
                    onChange={(e) => updateProject(proj.id, { year: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Order</label>
                  <input
                    type="number"
                    value={proj.order}
                    onChange={(e) => updateProject(proj.id, { order: Number(e.target.value) || 0 })}
                    className={inputClass}
                  />
                </div>
                <div className="flex items-center gap-2 pt-6">
                  <input
                    id={`feat-${proj.id}`}
                    type="checkbox"
                    checked={proj.featured}
                    onChange={(e) => updateProject(proj.id, { featured: e.target.checked })}
                    className="accent-[#C9A86A] w-4 h-4"
                  />
                  <label htmlFor={`feat-${proj.id}`} className="text-xs text-[#F6F2E9]">
                    Featured Flagship
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>Tech Stack (comma separated)</label>
                  <input
                    type="text"
                    value={proj.techStack.join(', ')}
                    onChange={(e) =>
                      updateProject(proj.id, {
                        techStack: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Live Website URL</label>
                  <input
                    type="url"
                    value={proj.liveUrl}
                    onChange={(e) => updateProject(proj.id, { liveUrl: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>GitHub Repository URL</label>
                  <input
                    type="url"
                    value={proj.githubUrl}
                    onChange={(e) => updateProject(proj.id, { githubUrl: e.target.value })}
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

  // Module 7: Manage Project Images
  if (activeModule === 7) {
    const activeProj =
      cms.projects.find((p) => p.id === selectedProjectId) || cms.projects[0];

    if (!activeProj) {
      return (
        <div className="rounded-xl border border-[#8A6D3B]/30 bg-[#14110D] p-8 text-sm text-[#D8D2C7]">
          No projects available. Add a project first in Module 6.
        </div>
      );
    }

    const updateActiveProj = (patch: Partial<ProjectItem>) => {
      onUpdateCms({
        ...cms,
        projects: cms.projects.map((p) => (p.id === activeProj.id ? { ...p, ...patch } : p)),
      });
    };

    return (
      <div className="rounded-xl border border-[#8A6D3B]/30 bg-[#14110D] p-6 space-y-6">
        <div>
          <label className={labelClass}>Select Project</label>
          <select
            value={activeProj.id}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className={inputClass}
          >
            {cms.projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.titleEn}
              </option>
            ))}
          </select>
        </div>

        {/* Cover Image */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start pt-4 border-t border-[#8A6D3B]/20">
          <div className="md:col-span-5 aspect-[4/3] rounded-lg overflow-hidden border border-[#8A6D3B]/35 bg-[#090806]">
            <img
              src={activeProj.imageUrl}
              alt={activeProj.titleEn}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="md:col-span-7 space-y-4">
            <label className={labelClass}>Primary Cover Image</label>
            <input
              type="text"
              value={activeProj.imageUrl}
              onChange={(e) => updateActiveProj({ imageUrl: e.target.value })}
              className={inputClass}
            />
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C9A86A] text-[#090806] text-xs font-semibold cursor-pointer hover:bg-[#E8D2A6]">
              <Upload className="w-4 h-4" />
              <span>{uploading ? 'Uploading...' : 'Upload New Cover Image'}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) =>
                  handleFileUpload(e, (url) => updateActiveProj({ imageUrl: url }))
                }
              />
            </label>
          </div>
        </div>

        {/* Gallery Images */}
        <div className="pt-4 border-t border-[#8A6D3B]/20 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h4 className="font-editorial text-xl text-[#F6F2E9]">Lightbox Gallery Images</h4>
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#C9A86A]/45 bg-[#090806] text-xs font-medium text-[#E8D2A6] cursor-pointer hover:border-[#C9A86A]">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Gallery Image</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) =>
                  handleFileUpload(e, (url) =>
                    updateActiveProj({ galleryImages: [...activeProj.galleryImages, url] })
                  )
                }
              />
            </label>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={newGalleryUrl}
              onChange={(e) => setNewGalleryUrl(e.target.value)}
              placeholder="Paste image URL to append to gallery"
              className={inputClass}
            />
            <button
              type="button"
              onClick={() => {
                if (!newGalleryUrl.trim()) return;
                updateActiveProj({
                  galleryImages: [...activeProj.galleryImages, newGalleryUrl.trim()],
                });
                setNewGalleryUrl('');
              }}
              className="px-4 py-2 rounded-lg bg-[#C9A86A] text-[#090806] text-xs font-semibold shrink-0"
            >
              Add URL
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {activeProj.galleryImages.map((imgUrl, idx) => (
              <div
                key={`${imgUrl}-${idx}`}
                className="relative group rounded-lg overflow-hidden border border-[#8A6D3B]/35 bg-[#090806] aspect-[4/3]"
              >
                <img
                  src={imgUrl}
                  alt={`Gallery ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateActiveProj({
                      galleryImages: activeProj.galleryImages.filter((_, i) => i !== idx),
                    })
                  }
                  className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[#090806]/90 border border-red-500/40 text-red-400 flex items-center justify-center opacity-90 hover:opacity-100"
                  aria-label="Remove gallery image"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Module 8: Edit Social Media Links
  if (activeModule === 8) {
    const c = cms.contactInfo;
    const updateContact = (patch: Partial<typeof c>) =>
      onUpdateCms({ ...cms, contactInfo: { ...c, ...patch } });

    return (
      <div className="rounded-xl border border-[#8A6D3B]/30 bg-[#14110D] p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className={labelClass}>Telegram Handle</label>
          <input
            type="text"
            value={c.telegramHandle}
            onChange={(e) => updateContact({ telegramHandle: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Telegram URL</label>
          <input
            type="url"
            value={c.telegramUrl}
            onChange={(e) => updateContact({ telegramUrl: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Instagram Handle</label>
          <input
            type="text"
            value={c.instagramHandle}
            onChange={(e) => updateContact({ instagramHandle: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Instagram URL</label>
          <input
            type="url"
            value={c.instagramUrl}
            onChange={(e) => updateContact({ instagramUrl: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>GitHub URL</label>
          <input
            type="url"
            value={c.githubUrl}
            onChange={(e) => updateContact({ githubUrl: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>LinkedIn / Secondary URL</label>
          <input
            type="url"
            value={c.linkedinUrl}
            onChange={(e) => updateContact({ linkedinUrl: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>
    );
  }

  // Module 9: Edit Contact Information
  if (activeModule === 9) {
    const c = cms.contactInfo;
    const updateContact = (patch: Partial<typeof c>) =>
      onUpdateCms({ ...cms, contactInfo: { ...c, ...patch } });

    return (
      <div className="rounded-xl border border-[#8A6D3B]/30 bg-[#14110D] p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className={labelClass}>Display Name</label>
          <input
            type="text"
            value={c.name}
            onChange={(e) => updateContact({ name: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Phone Number</label>
          <input
            type="text"
            value={c.phone}
            onChange={(e) => updateContact({ phone: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Google / Contact Email</label>
          <input
            type="email"
            value={c.email}
            onChange={(e) => updateContact({ email: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Location (EN)</label>
          <input
            type="text"
            value={c.locationEn}
            onChange={(e) => updateContact({ locationEn: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>
    );
  }

  // Module 10: Manage Experience and Education
  if (activeModule === 10) {
    const addExp = (type: 'experience' | 'education') => {
      const next: ExperienceItem = {
        id: `${type}-${Date.now()}`,
        type,
        roleUz: type === 'experience' ? 'Yangi Lavozim' : "Yangi Yo'nalish",
        roleEn: type === 'experience' ? 'New Role' : 'New Degree / Program',
        organization: 'Organization',
        period: '2026',
        location: 'Toshkent',
        descriptionUz: "Tavsif.",
        descriptionEn: 'Description.',
      };
      onUpdateCms({ ...cms, experience: [next, ...cms.experience] });
    };

    const updateExp = (id: string, patch: Partial<ExperienceItem>) => {
      onUpdateCms({
        ...cms,
        experience: cms.experience.map((item) => (item.id === id ? { ...item, ...patch } : item)),
      });
    };

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={() => addExp('experience')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#C9A86A] text-[#090806] text-xs font-semibold"
          >
            <Plus className="w-4 h-4" /> Add Experience
          </button>
          <button
            type="button"
            onClick={() => addExp('education')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#C9A86A]/50 bg-[#14110D] text-[#E8D2A6] text-xs font-semibold"
          >
            <Plus className="w-4 h-4" /> Add Education
          </button>
        </div>

        <div className="space-y-4">
          {cms.experience.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-[#8A6D3B]/30 bg-[#14110D] p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-4">
                <select
                  value={item.type}
                  onChange={(e) =>
                    updateExp(item.id, { type: e.target.value as 'experience' | 'education' })
                  }
                  className="rounded-md border border-[#8A6D3B]/35 bg-[#090806] px-3 py-1.5 text-xs text-[#E8D2A6]"
                >
                  <option value="experience">Experience</option>
                  <option value="education">Education</option>
                </select>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateCms({
                      ...cms,
                      experience: cms.experience.filter((e) => e.id !== item.id),
                    })
                  }
                  className="px-3 py-1.5 rounded-md border border-red-500/40 text-red-400 text-xs inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>Role / Degree (UZ)</label>
                  <input
                    type="text"
                    value={item.roleUz}
                    onChange={(e) => updateExp(item.id, { roleUz: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Role / Degree (EN)</label>
                  <input
                    type="text"
                    value={item.roleEn}
                    onChange={(e) => updateExp(item.id, { roleEn: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Organization</label>
                  <input
                    type="text"
                    value={item.organization}
                    onChange={(e) => updateExp(item.id, { organization: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Period</label>
                  <input
                    type="text"
                    value={item.period}
                    onChange={(e) => updateExp(item.id, { period: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Location</label>
                  <input
                    type="text"
                    value={item.location}
                    onChange={(e) => updateExp(item.id, { location: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Description (UZ)</label>
                  <textarea
                    rows={2}
                    value={item.descriptionUz}
                    onChange={(e) => updateExp(item.id, { descriptionUz: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Description (EN)</label>
                  <textarea
                    rows={2}
                    value={item.descriptionEn}
                    onChange={(e) => updateExp(item.id, { descriptionEn: e.target.value })}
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

  return null;
}
