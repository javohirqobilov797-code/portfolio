import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DEFAULT_PORTFOLIO_CMS } from '../src/data/defaultPortfolio.ts';
import type {
  AnalyticsData,
  ContactSubmission,
  PortfolioCMS,
  TelegramPublicStatus,
} from '../src/types/portfolio.ts';

export interface AdminCredentialRecord {
  email: string;
  salt: string;
  passwordHash: string;
  claimedAt: string;
}

export interface TelegramConfigRecord {
  botToken: string;
  chatId: string;
  connected: boolean;
  notifyOnContact: boolean;
  notifyOnBooking: boolean;
  lastTestedAt: string | null;
  lastTestSuccess: boolean | null;
  lastTestMessage: string | null;
}

export interface DatabaseState {
  cms: PortfolioCMS;
  submissions: ContactSubmission[];
  analytics: AnalyticsData;
  telegram: TelegramConfigRecord;
  adminCredential: AdminCredentialRecord | null;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.resolve(DATA_DIR, 'portfolio-db.json');

function buildInitialAnalytics(): AnalyticsData {
  const days: { date: string; views: number }[] = [];
  const now = new Date();
  const baseCounts = [42, 58, 51, 74, 89, 96, 114];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    days.push({
      date: d.toISOString().slice(0, 10),
      views: baseCounts[6 - i] ?? 50,
    });
  }
  return {
    totalViews: 524,
    uniqueVisitors: 318,
    projectClicks: {
      'proj-salamander': 64,
      'proj-horlogerie': 49,
      'proj-arquitex': 37,
      'proj-samarkand': 28,
    },
    dailyViews: days,
    recentEvents: [
      {
        id: 'evt-init-1',
        type: 'page_view',
        label: 'Portfolio flagship session',
        timestamp: new Date().toISOString(),
      },
    ],
  };
}

function createInitialState(): DatabaseState {
  return {
    cms: structuredClone(DEFAULT_PORTFOLIO_CMS),
    submissions: [],
    analytics: buildInitialAnalytics(),
    telegram: {
      botToken: '',
      chatId: '',
      connected: false,
      notifyOnContact: true,
      notifyOnBooking: true,
      lastTestedAt: null,
      lastTestSuccess: null,
      lastTestMessage: null,
    },
    adminCredential: null,
  };
}

let cachedState: DatabaseState | null = null;

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function loadDatabase(): DatabaseState {
  if (cachedState) {
    return cachedState;
  }

  ensureDataDir();
  if (fs.existsSync(DB_PATH)) {
    try {
      const raw = fs.readFileSync(DB_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<DatabaseState>;
      const fallback = createInitialState();
      cachedState = {
        cms: {
          ...fallback.cms,
          ...(parsed.cms ?? {}),
          profile: { ...fallback.cms.profile, ...(parsed.cms?.profile ?? {}) },
          hero: { ...fallback.cms.hero, ...(parsed.cms?.hero ?? {}) },
          contactInfo: { ...fallback.cms.contactInfo, ...(parsed.cms?.contactInfo ?? {}) },
          theme: { ...fallback.cms.theme, ...(parsed.cms?.theme ?? {}) },
          animations: { ...fallback.cms.animations, ...(parsed.cms?.animations ?? {}) },
          texts: { ...fallback.cms.texts, ...(parsed.cms?.texts ?? {}) },
          seo: { ...fallback.cms.seo, ...(parsed.cms?.seo ?? {}) },
          siteSettings: { ...fallback.cms.siteSettings, ...(parsed.cms?.siteSettings ?? {}) },
        },
        submissions: Array.isArray(parsed.submissions) ? parsed.submissions : [],
        analytics: parsed.analytics ?? fallback.analytics,
        telegram: { ...fallback.telegram, ...(parsed.telegram ?? {}) },
        adminCredential: parsed.adminCredential ?? null,
      };
      return cachedState;
    } catch (error) {
      console.error('Failed to parse portfolio-db.json, initializing fresh state:', error);
    }
  }

  cachedState = createInitialState();
  saveDatabase(cachedState);
  return cachedState;
}

export function saveDatabase(nextState: DatabaseState): void {
  ensureDataDir();
  cachedState = nextState;
  const tmpPath = path.resolve(DATA_DIR, `portfolio-db.${crypto.randomUUID()}.tmp`);
  fs.writeFileSync(tmpPath, JSON.stringify(nextState, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
}

export function maskSecretToken(token: string): string {
  const trimmed = token.trim();
  if (!trimmed) return '';
  if (trimmed.length <= 10) return '••••••••••';
  return `${trimmed.slice(0, 6)}••••••${trimmed.slice(-4)}`;
}

export function getResolvedTelegramCredentials(state: DatabaseState): {
  botToken: string;
  chatId: string;
  envConfigured: boolean;
} {
  const envToken = (process.env.TELEGRAM_BOT_TOKEN ?? '').trim();
  const envChatId = (process.env.TELEGRAM_CHAT_ID ?? '').trim();
  const botToken = envToken || state.telegram.botToken.trim();
  const chatId = envChatId || state.telegram.chatId.trim();
  return {
    botToken,
    chatId,
    envConfigured: Boolean(envToken && envChatId),
  };
}

export function toTelegramPublicStatus(state: DatabaseState): TelegramPublicStatus {
  const { botToken, chatId, envConfigured } = getResolvedTelegramCredentials(state);
  const hasToken = Boolean(botToken);
  return {
    hasToken,
    maskedToken: maskSecretToken(botToken),
    chatId,
    connected: Boolean(hasToken && chatId && (state.telegram.connected || envConfigured)),
    notifyOnContact: state.telegram.notifyOnContact,
    notifyOnBooking: state.telegram.notifyOnBooking,
    lastTestedAt: state.telegram.lastTestedAt,
    lastTestSuccess: state.telegram.lastTestSuccess,
    lastTestMessage: state.telegram.lastTestMessage,
    envConfigured,
  };
}
