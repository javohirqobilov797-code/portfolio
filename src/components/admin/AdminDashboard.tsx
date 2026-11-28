import { useCallback, useEffect, useState } from 'react';
import {
  Award,
  BarChart3,
  Briefcase,
  Camera,
  DatabaseBackup,
  ExternalLink,
  FileText,
  FolderKanban,
  Globe,
  Images,
  Inbox,
  LayoutList,
  Loader2,
  LogOut,
  Palette,
  PhoneCall,
  Save,
  Search,
  Send,
  Share2,
  Sparkles,
  UserCog,
  Wrench,
} from 'lucide-react';
import type {
  AdminDashboardPayload,
  PortfolioCMS,
} from '../../types/portfolio';
import { useToast } from '../ToastProvider';
import { AdminCoreModules } from './AdminCoreModules';
import { AdminSystemModules } from './AdminSystemModules';

interface AdminDashboardProps {
  token: string;
  adminEmail: string;
  onExitToSite: () => void;
  onLogout: () => void;
  onCmsSynced: (cms: PortfolioCMS) => void;
}

const MODULES = [
  { id: 1, label: 'Overview & Analytics', icon: BarChart3 },
  { id: 2, label: 'Personal Information', icon: UserCog },
  { id: 3, label: 'Profile Photo', icon: Camera },
  { id: 4, label: 'Biography & Hero', icon: FileText },
  { id: 5, label: 'Skills & Tech', icon: Wrench },
  { id: 6, label: 'Projects CRUD', icon: FolderKanban },
  { id: 7, label: 'Project Images', icon: Images },
  { id: 8, label: 'Social Links', icon: Share2 },
  { id: 9, label: 'Contact Info', icon: PhoneCall },
  { id: 10, label: 'Experience & Edu', icon: Briefcase },
  { id: 11, label: 'Achievements', icon: Award },
  { id: 12, label: 'Website Texts', icon: Globe },
  { id: 13, label: 'Colors & Themes', icon: Palette },
  { id: 14, label: 'Homepage Sections', icon: LayoutList },
  { id: 15, label: 'Animations', icon: Sparkles },
  { id: 16, label: 'Contact Inbox', icon: Inbox },
  { id: 17, label: 'Telegram Bot', icon: Send },
  { id: 18, label: 'SEO Settings', icon: Search },
  { id: 19, label: 'Website Settings', icon: Globe },
  { id: 20, label: 'Backup & Export', icon: DatabaseBackup },
] as const;

export function AdminDashboard({
  token,
  adminEmail,
  onExitToSite,
  onLogout,
  onCmsSynced,
}: AdminDashboardProps) {
  const { pushToast } = useToast();
  const [activeModule, setActiveModule] = useState<number>(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [data, setData] = useState<AdminDashboardPayload | null>(null);

  const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        pushToast('Session expired. Please sign in again.', 'error');
        onLogout();
        return;
      }
      const payload = (await res.json()) as AdminDashboardPayload;
      setData(payload);
      setDirty(false);
    } catch {
      pushToast('Failed to load admin dashboard data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [token, pushToast, onLogout]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleUpdateCms = (nextCms: PortfolioCMS) => {
    if (!data) return;
    setData({ ...data, cms: nextCms });
    setDirty(true);
  };

  const handleSaveCms = async () => {
    if (!data || saving) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/portfolio', {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify({ cms: data.cms }),
      });
      const result = (await res.json()) as { ok?: boolean; cms?: PortfolioCMS; error?: string };
      if (!res.ok || !result.cms) {
        pushToast(result.error || 'Could not save changes.', 'error');
        return;
      }
      setData({ ...data, cms: result.cms });
      setDirty(false);
      onCmsSynced(result.cms);
      pushToast('Changes saved and published live!', 'success');
    } catch {
      pushToast('Network error while saving.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleUploadImage = async (file: File): Promise<string | null> => {
    if (file.size > 3 * 1024 * 1024) {
      pushToast('Image must be 3 MB or smaller.', 'error');
      return null;
    }

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('File read error'));
      reader.readAsDataURL(file);
    });

    try {
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ dataUrl }),
      });
      const result = (await res.json()) as { ok?: boolean; url?: string; error?: string };
      if (!res.ok || !result.url) {
        pushToast(result.error || 'Upload failed.', 'error');
        return null;
      }
      pushToast('Image uploaded successfully. Remember to click Save Changes.', 'success');
      return result.url;
    } catch {
      pushToast('Failed to upload image.', 'error');
      return null;
    }
  };

  const handleSubmissionStatus = async (
    id: string,
    status: 'unread' | 'read' | 'archived'
  ) => {
    if (!data) return;
    const res = await fetch(`/api/admin/submissions/${id}`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setData({
        ...data,
        submissions: data.submissions.map((s) => (s.id === id ? { ...s, status } : s)),
      });
      pushToast(`Submission marked as ${status}.`, 'success');
    }
  };

  const handleSubmissionDelete = async (id: string) => {
    if (!data) return;
    const res = await fetch(`/api/admin/submissions/${id}`, {
      method: 'DELETE',
      headers: authHeaders,
    });
    if (res.ok) {
      setData({
        ...data,
        submissions: data.submissions.filter((s) => s.id !== id),
      });
      pushToast('Submission deleted.', 'info');
    }
  };

  const handleTelegramSave = async (payload: {
    botToken: string;
    chatId: string;
    connected: boolean;
    notifyOnContact: boolean;
    notifyOnBooking: boolean;
  }) => {
    if (!data) return;
    const res = await fetch('/api/admin/telegram', {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify(payload),
    });
    const result = (await res.json()) as {
      ok?: boolean;
      telegram?: AdminDashboardPayload['telegram'];
      error?: string;
    };
    if (!res.ok || !result.telegram) {
      pushToast(result.error || 'Failed to save Telegram settings.', 'error');
      return;
    }
    setData({ ...data, telegram: result.telegram });
    pushToast('Telegram configuration saved securely.', 'success');
  };

  const handleTelegramTest = async () => {
    if (!data) return;
    const res = await fetch('/api/admin/telegram/test', {
      method: 'POST',
      headers: authHeaders,
    });
    const result = (await res.json()) as {
      ok?: boolean;
      telegram?: AdminDashboardPayload['telegram'];
      error?: string;
    };
    if (result.telegram) {
      setData({ ...data, telegram: result.telegram });
    }
    if (!res.ok || !result.ok) {
      pushToast(result.error || 'Telegram test failed.', 'error');
      return;
    }
    pushToast('Test message delivered to Telegram!', 'success');
  };

  const handleTelegramDisconnect = async () => {
    if (!data) return;
    const res = await fetch('/api/admin/telegram/disconnect', {
      method: 'POST',
      headers: authHeaders,
    });
    const result = (await res.json()) as { telegram?: AdminDashboardPayload['telegram'] };
    if (result.telegram) {
      setData({ ...data, telegram: result.telegram });
    }
    pushToast('Telegram bot disconnected.', 'info');
  };

  const handleExportBackup = async () => {
    const res = await fetch('/api/admin/export', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      pushToast('Export failed.', 'error');
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `javohir-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Backup JSON downloaded.', 'success');
  };

  const handleImportBackup = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await fetch('/api/admin/import', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify(parsed),
      });
      const result = (await res.json()) as {
        ok?: boolean;
        cms?: PortfolioCMS;
        submissions?: AdminDashboardPayload['submissions'];
        error?: string;
      };
      if (!res.ok || !result.cms) {
        pushToast(result.error || 'Invalid backup file.', 'error');
        return;
      }
      if (data) {
        setData({
          ...data,
          cms: result.cms,
          submissions: result.submissions || data.submissions,
        });
      }
      onCmsSynced(result.cms);
      setDirty(false);
      pushToast('Backup restored successfully!', 'success');
    } catch {
      pushToast('Could not parse JSON backup file.', 'error');
    }
  };

  const currentMeta = MODULES.find((m) => m.id === activeModule) || MODULES[0];

  return (
    <div className="min-h-screen bg-[#090806] text-[#F6F2E9] flex flex-col lg:flex-row">
      {/* Left Sidebar (260px on Desktop) */}
      <aside className="w-full lg:w-[272px] shrink-0 border-b lg:border-b-0 lg:border-r border-[#8A6D3B]/30 bg-[#14110D] flex flex-col">
        <div className="px-6 py-5 border-b border-[#8A6D3B]/25 flex items-center justify-between">
          <div>
            <p className="font-editorial text-xl tracking-[0.16em] text-[#E8D2A6]">JQ ATELIER</p>
            <p className="text-[11px] text-[#D8D2C7]/65 truncate max-w-[180px]">{adminEmail}</p>
          </div>
          <span className="tabular-nums text-[11px] text-[#C9A86A]">20 Modules</span>
        </div>

        <nav className="flex-1 overflow-x-auto lg:overflow-y-auto p-3 flex lg:flex-col gap-1">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            const active = mod.id === activeModule;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setActiveModule(mod.id)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 text-left ${
                  active
                    ? 'bg-[#C9A86A] text-[#090806] font-semibold'
                    : 'text-[#D8D2C7] hover:bg-[#1C1712] hover:text-[#F6F2E9]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>
                  <span className="tabular-nums opacity-70 mr-1.5">
                    {String(mod.id).padStart(2, '0')}.
                  </span>
                  {mod.label}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#8A6D3B]/25 flex items-center gap-2">
          <button
            type="button"
            onClick={onExitToSite}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#8A6D3B]/40 bg-[#090806] text-xs font-medium text-[#E8D2A6] hover:border-[#C9A86A]"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Live Site</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-red-500/35 bg-[#090806] text-xs font-medium text-red-400 hover:bg-red-950/30"
            title="Log out"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Sticky Top Breadcrumb & Save Bar */}
        <header className="sticky top-0 z-30 bg-[#090806]/95 border-b border-[#8A6D3B]/25 px-6 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] tracking-[0.18em] text-[#8A6D3B]">
              Admin Console / Module {String(currentMeta.id).padStart(2, '0')}
            </p>
            <h1 className="font-editorial text-2xl sm:text-3xl text-[#F6F2E9]">
              {currentMeta.label}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {dirty && (
              <span className="text-xs text-[#E8D2A6]">Unsaved changes</span>
            )}
            <button
              type="button"
              disabled={!dirty || saving}
              onClick={handleSaveCms}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C9A86A] text-[#090806] text-xs font-semibold hover:bg-[#E8D2A6] disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </header>

        <div className="flex-1 p-6 sm:p-8 max-w-6xl w-full">
          {loading || !data ? (
            <div className="space-y-4">
              <div className="h-24 rounded-xl bg-[#14110D] border border-[#8A6D3B]/20 animate-pulse" />
              <div className="h-64 rounded-xl bg-[#14110D] border border-[#8A6D3B]/20 animate-pulse" />
            </div>
          ) : activeModule <= 10 ? (
            <AdminCoreModules
              activeModule={activeModule}
              cms={data.cms}
              analytics={data.analytics}
              submissions={data.submissions}
              onUpdateCms={handleUpdateCms}
              onUploadImage={handleUploadImage}
            />
          ) : (
            <AdminSystemModules
              activeModule={activeModule}
              cms={data.cms}
              submissions={data.submissions}
              telegram={data.telegram}
              onUpdateCms={handleUpdateCms}
              onSubmissionStatus={handleSubmissionStatus}
              onSubmissionDelete={handleSubmissionDelete}
              onTelegramSave={handleTelegramSave}
              onTelegramTest={handleTelegramTest}
              onTelegramDisconnect={handleTelegramDisconnect}
              onExportBackup={handleExportBackup}
              onImportBackup={handleImportBackup}
            />
          )}
        </div>
      </main>
    </div>
  );
}
