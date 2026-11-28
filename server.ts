import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import express from 'express';
import {
  checkRateLimit,
  claimInitialAdmin,
  getAuthMode,
  getConfiguredAdminEmail,
  issueAdminToken,
  requireAdmin,
  verifyPassword,
  type AuthenticatedRequest,
} from './server/auth.ts';
import {
  getResolvedTelegramCredentials,
  loadDatabase,
  saveDatabase,
  toTelegramPublicStatus,
} from './server/storage.ts';
import {
  formatContactNotificationHtml,
  formatTelegramTestHtml,
  sendTelegramMessage,
} from './server/telegram.ts';
import type { ContactSubmission, PortfolioCMS } from './src/types/portfolio.ts';

const PORT = 3000;
const UPLOAD_DIR = path.resolve(process.cwd(), 'public', 'uploads');

function getClientIp(req: express.Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '6mb' }));

  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
  app.use('/uploads', express.static(UPLOAD_DIR));

  // ---------- PUBLIC PORTFOLIO ENDPOINTS ----------
  app.get('/api/portfolio', (_req, res) => {
    const db = loadDatabase();
    res.json({ cms: db.cms });
  });

  app.post('/api/analytics/track', (req, res) => {
    const db = loadDatabase();
    if (!db.cms.siteSettings.analyticsTracking) {
      res.json({ ok: true });
      return;
    }

    const type = sanitizeText(req.body?.type, 40) || 'page_view';
    const label = sanitizeText(req.body?.label, 120) || 'Session';
    const projectId = sanitizeText(req.body?.projectId, 80);

    if (type === 'page_view') {
      db.analytics.totalViews += 1;
      const today = new Date().toISOString().slice(0, 10);
      const dayEntry = db.analytics.dailyViews.find((d) => d.date === today);
      if (dayEntry) {
        dayEntry.views += 1;
      } else {
        db.analytics.dailyViews.push({ date: today, views: 1 });
        if (db.analytics.dailyViews.length > 14) {
          db.analytics.dailyViews.shift();
        }
      }
    } else if (type === 'project_click' && projectId) {
      db.analytics.projectClicks[projectId] = (db.analytics.projectClicks[projectId] ?? 0) + 1;
    }

    db.analytics.recentEvents.unshift({
      id: `evt-${crypto.randomUUID().slice(0, 8)}`,
      type,
      label,
      timestamp: new Date().toISOString(),
    });
    if (db.analytics.recentEvents.length > 25) {
      db.analytics.recentEvents.length = 25;
    }

    saveDatabase(db);
    res.json({ ok: true });
  });

  app.post('/api/contact', async (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`contact:${ip}`, 5, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Juda ko‘p urinish. Iltimos, birozdan so‘ng qayta urinib ko‘ring.' });
      return;
    }

    const name = sanitizeText(req.body?.name, 120);
    const email = sanitizeText(req.body?.email, 160);
    const phone = sanitizeText(req.body?.phone, 40);
    const subject = sanitizeText(req.body?.subject, 160);
    const message = sanitizeText(req.body?.message, 4000);

    if (name.length < 2) {
      res.status(400).json({ error: 'Ism kamida 2 ta belgidan iborat bo‘lishi kerak.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Yaroqli email manzilini kiriting.' });
      return;
    }
    if (message.length < 5) {
      res.status(400).json({ error: 'Xabar matni kamida 5 ta belgidan iborat bo‘lishi kerak.' });
      return;
    }

    const db = loadDatabase();
    const { botToken, chatId, envConfigured } = getResolvedTelegramCredentials(db);

    let telegramSent = false;
    let telegramError: string | undefined;

    const shouldNotify =
      Boolean(botToken && chatId) &&
      (db.telegram.connected || envConfigured) &&
      db.telegram.notifyOnContact;

    const timestamp = new Date().toISOString();

    if (shouldNotify) {
      const html = formatContactNotificationHtml({
        name,
        email,
        phone,
        subject,
        message,
        timestamp,
      });
      const tgResult = await sendTelegramMessage(botToken, chatId, html);
      telegramSent = tgResult.ok;
      if (!tgResult.ok) {
        telegramError = tgResult.description;
      }
    }

    const submission: ContactSubmission = {
      id: `sub-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      phone,
      subject,
      message,
      status: 'unread',
      telegramSent,
      ...(telegramError ? { telegramError } : {}),
      createdAt: timestamp,
    };

    db.submissions.unshift(submission);
    db.analytics.recentEvents.unshift({
      id: `evt-${crypto.randomUUID().slice(0, 8)}`,
      type: 'contact_submission',
      label: `Murojaat: ${name}`,
      timestamp,
    });
    if (db.analytics.recentEvents.length > 25) {
      db.analytics.recentEvents.length = 25;
    }
    saveDatabase(db);

    res.status(201).json({
      ok: true,
      submissionId: submission.id,
      telegramSent,
    });
  });

  // ---------- AUTHENTICATION ENDPOINTS ----------
  app.get('/api/auth/status', (_req, res) => {
    const mode = getAuthMode();
    const db = loadDatabase();
    const adminEmailHint =
      mode === 'claimed' && db.adminCredential
        ? db.adminCredential.email
        : getConfiguredAdminEmail();

    res.json({
      mode,
      adminEmailHint,
    });
  });

  app.post('/api/auth/setup', (req, res) => {
    const email = sanitizeText(req.body?.email, 160);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    const result = claimInitialAdmin(email, password);
    if (!result.ok) {
      res.status(403).json({ error: result.error });
      return;
    }

    const token = issueAdminToken(email);
    res.status(201).json({ token, email: email.trim().toLowerCase() });
  });

  app.post('/api/auth/login', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`login:${ip}`, 8, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait 15 minutes.' });
      return;
    }

    const email = sanitizeText(req.body?.email, 160);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (getAuthMode() === 'unclaimed') {
      res.status(400).json({ error: 'Admin password has not been claimed yet.' });
      return;
    }

    if (!verifyPassword(email, password)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = issueAdminToken(email);
    res.json({ token, email: email.trim().toLowerCase() });
  });

  app.get('/api/auth/me', requireAdmin, (req: AuthenticatedRequest, res) => {
    res.json({ authenticated: true, email: req.admin?.email ?? '' });
  });

  // ---------- PROTECTED ADMIN ENDPOINTS ----------
  app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
    const db = loadDatabase();
    res.json({
      cms: db.cms,
      submissions: db.submissions,
      analytics: db.analytics,
      telegram: toTelegramPublicStatus(db),
    });
  });

  app.put('/api/admin/portfolio', requireAdmin, (req, res) => {
    const incomingCms = req.body?.cms as Partial<PortfolioCMS> | undefined;
    if (!incomingCms || typeof incomingCms !== 'object') {
      res.status(400).json({ error: 'Invalid CMS payload.' });
      return;
    }

    const db = loadDatabase();
    db.cms = {
      ...db.cms,
      ...incomingCms,
      profile: incomingCms.profile ? { ...db.cms.profile, ...incomingCms.profile } : db.cms.profile,
      hero: incomingCms.hero ? { ...db.cms.hero, ...incomingCms.hero } : db.cms.hero,
      skills: Array.isArray(incomingCms.skills) ? incomingCms.skills : db.cms.skills,
      projects: Array.isArray(incomingCms.projects) ? incomingCms.projects : db.cms.projects,
      experience: Array.isArray(incomingCms.experience) ? incomingCms.experience : db.cms.experience,
      achievements: Array.isArray(incomingCms.achievements) ? incomingCms.achievements : db.cms.achievements,
      contactInfo: incomingCms.contactInfo ? { ...db.cms.contactInfo, ...incomingCms.contactInfo } : db.cms.contactInfo,
      theme: incomingCms.theme ? { ...db.cms.theme, ...incomingCms.theme } : db.cms.theme,
      sections: Array.isArray(incomingCms.sections) ? incomingCms.sections : db.cms.sections,
      animations: incomingCms.animations ? { ...db.cms.animations, ...incomingCms.animations } : db.cms.animations,
      texts: incomingCms.texts ? { ...db.cms.texts, ...incomingCms.texts } : db.cms.texts,
      seo: incomingCms.seo ? { ...db.cms.seo, ...incomingCms.seo } : db.cms.seo,
      siteSettings: incomingCms.siteSettings ? { ...db.cms.siteSettings, ...incomingCms.siteSettings } : db.cms.siteSettings,
    };

    saveDatabase(db);
    res.json({ ok: true, cms: db.cms });
  });

  app.post('/api/admin/upload', requireAdmin, (req, res) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = /^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Only PNG, JPG, or WEBP image uploads are supported.' });
      return;
    }

    const mime = match[1];
    const base64Data = match[2];
    const buffer = Buffer.from(base64Data, 'base64');
    if (buffer.length > 3 * 1024 * 1024) {
      res.status(400).json({ error: 'Image file size must be 3 MB or smaller.' });
      return;
    }

    const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
    const filename = `media-${crypto.randomUUID()}.${ext}`;
    const resolvedPath = path.resolve(UPLOAD_DIR, filename);

    if (!resolvedPath.startsWith(UPLOAD_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }

    fs.writeFileSync(resolvedPath, buffer);
    res.status(201).json({ ok: true, url: `/uploads/${filename}` });
  });

  app.patch('/api/admin/submissions/:id', requireAdmin, (req, res) => {
    const id = sanitizeText(req.params.id, 64);
    const status = req.body?.status;
    if (status !== 'unread' && status !== 'read' && status !== 'archived') {
      res.status(400).json({ error: 'Invalid submission status.' });
      return;
    }

    const db = loadDatabase();
    const target = db.submissions.find((s) => s.id === id);
    if (!target) {
      res.status(404).json({ error: 'Submission not found.' });
      return;
    }

    target.status = status;
    saveDatabase(db);
    res.json({ ok: true, submission: target });
  });

  app.delete('/api/admin/submissions/:id', requireAdmin, (req, res) => {
    const id = sanitizeText(req.params.id, 64);
    const db = loadDatabase();
    const before = db.submissions.length;
    db.submissions = db.submissions.filter((s) => s.id !== id);
    if (db.submissions.length === before) {
      res.status(404).json({ error: 'Submission not found.' });
      return;
    }

    saveDatabase(db);
    res.json({ ok: true });
  });

  app.put('/api/admin/telegram', requireAdmin, (req, res) => {
    const db = loadDatabase();
    const newToken = sanitizeText(req.body?.botToken, 180);
    const newChatId = sanitizeText(req.body?.chatId, 80);
    const notifyOnContact = Boolean(req.body?.notifyOnContact ?? db.telegram.notifyOnContact);
    const notifyOnBooking = Boolean(req.body?.notifyOnBooking ?? db.telegram.notifyOnBooking);
    const connected =
      typeof req.body?.connected === 'boolean' ? req.body.connected : db.telegram.connected;

    if (newToken && !newToken.includes('••••')) {
      db.telegram.botToken = newToken;
    }
    if (typeof req.body?.chatId === 'string') {
      db.telegram.chatId = newChatId;
    }
    db.telegram.notifyOnContact = notifyOnContact;
    db.telegram.notifyOnBooking = notifyOnBooking;

    const resolved = getResolvedTelegramCredentials(db);
    db.telegram.connected = Boolean(connected && resolved.botToken && resolved.chatId);

    saveDatabase(db);
    res.json({ ok: true, telegram: toTelegramPublicStatus(db) });
  });

  app.post('/api/admin/telegram/test', requireAdmin, async (_req, res) => {
    const db = loadDatabase();
    const { botToken, chatId } = getResolvedTelegramCredentials(db);
    const result = await sendTelegramMessage(botToken, chatId, formatTelegramTestHtml());

    db.telegram.lastTestedAt = new Date().toISOString();
    db.telegram.lastTestSuccess = result.ok;
    db.telegram.lastTestMessage = result.ok
      ? 'Test message delivered to Telegram.'
      : result.description || 'Failed to deliver message.';

    if (result.ok) {
      db.telegram.connected = true;
    }
    saveDatabase(db);

    if (!result.ok) {
      res.status(400).json({
        ok: false,
        error: result.description,
        telegram: toTelegramPublicStatus(db),
      });
      return;
    }

    res.json({
      ok: true,
      telegram: toTelegramPublicStatus(db),
    });
  });

  app.post('/api/admin/telegram/disconnect', requireAdmin, (_req, res) => {
    const db = loadDatabase();
    db.telegram.botToken = '';
    db.telegram.chatId = '';
    db.telegram.connected = false;
    db.telegram.lastTestedAt = null;
    db.telegram.lastTestSuccess = null;
    db.telegram.lastTestMessage = null;
    saveDatabase(db);
    res.json({ ok: true, telegram: toTelegramPublicStatus(db) });
  });

  app.get('/api/admin/export', requireAdmin, (_req, res) => {
    const db = loadDatabase();
    res.json({
      exportedAt: new Date().toISOString(),
      version: '1.0',
      cms: db.cms,
      submissions: db.submissions,
      analytics: db.analytics,
    });
  });

  app.post('/api/admin/import', requireAdmin, (req, res) => {
    const payload = req.body;
    if (!payload || typeof payload !== 'object' || !payload.cms || !payload.cms.profile) {
      res.status(400).json({ error: 'Invalid backup JSON file structure.' });
      return;
    }

    const db = loadDatabase();
    db.cms = { ...db.cms, ...payload.cms };
    if (Array.isArray(payload.submissions)) {
      db.submissions = payload.submissions;
    }
    saveDatabase(db);
    res.json({ ok: true, cms: db.cms, submissions: db.submissions });
  });

  // ---------- VITE DEV MIDDLEWARE / STATIC PRODUCTION ----------
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
