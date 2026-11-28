import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { loadDatabase, saveDatabase } from './storage.ts';

const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

function getSigningSecret(): string {
  const envSecret = (process.env.SESSION_SECRET ?? '').trim();
  return envSecret || EPHEMERAL_SECRET;
}

export function getConfiguredAdminEmail(): string {
  return (process.env.ADMIN_EMAIL ?? 'qobilov797@gmail.com').trim().toLowerCase();
}

export function getEnvAdminPassword(): string {
  return (process.env.ADMIN_PASSWORD ?? '').trim();
}

export function getAuthMode(): 'env' | 'claimed' | 'unclaimed' {
  if (getEnvAdminPassword().length > 0) {
    return 'env';
  }
  const db = loadDatabase();
  if (db.adminCredential && db.adminCredential.passwordHash) {
    return 'claimed';
  }
  return 'unclaimed';
}

export function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

export function constantTimeEquals(a: string, b: string): boolean {
  const bufA = crypto.createHash('sha256').update(a).digest();
  const bufB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyPassword(email: string, password: string): boolean {
  const normalizedEmail = email.trim().toLowerCase();
  const envPassword = getEnvAdminPassword();
  const expectedEmail = getConfiguredAdminEmail();

  if (envPassword.length > 0) {
    return constantTimeEquals(normalizedEmail, expectedEmail) && constantTimeEquals(password, envPassword);
  }

  const db = loadDatabase();
  if (!db.adminCredential) {
    return false;
  }

  if (!constantTimeEquals(normalizedEmail, db.adminCredential.email.toLowerCase())) {
    return false;
  }

  const computedHash = hashPassword(password, db.adminCredential.salt);
  const storedBuf = Buffer.from(db.adminCredential.passwordHash, 'hex');
  const computedBuf = Buffer.from(computedHash, 'hex');
  if (storedBuf.length !== computedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(storedBuf, computedBuf);
}

export function claimInitialAdmin(email: string, password: string): { ok: boolean; error?: string } {
  if (getAuthMode() !== 'unclaimed') {
    return { ok: false, error: 'Admin account has already been configured.' };
  }

  const cleanEmail = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, error: 'Please provide a valid email address.' };
  }
  if (password.length < 8 || password.length > 128) {
    return { ok: false, error: 'Password must be between 8 and 128 characters.' };
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPassword(password, salt);

  const db = loadDatabase();
  db.adminCredential = {
    email: cleanEmail,
    salt,
    passwordHash,
    claimedAt: new Date().toISOString(),
  };
  saveDatabase(db);
  return { ok: true };
}

interface TokenPayload {
  email: string;
  role: 'admin';
  iat: number;
  exp: number;
}

export function issueAdminToken(email: string): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: TokenPayload = {
    email: email.trim().toLowerCase(),
    role: 'admin',
    iat: now,
    exp: now + 60 * 60 * 24, // 24 hours
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyAdminToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');

  const sigBufA = Buffer.from(providedSig, 'utf8');
  const sigBufB = Buffer.from(expectedSig, 'utf8');
  if (sigBufA.length !== sigBufB.length || !crypto.timingSafeEqual(sigBufA, sigBufB)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (parsed.role !== 'admin' || typeof parsed.exp !== 'number') return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export interface AuthenticatedRequest extends Request {
  admin?: TokenPayload;
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Admin authentication required.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  const payload = verifyAdminToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Unauthorized: Invalid or expired session token.' });
    return;
  }

  req.admin = payload;
  next();
}

// Simple in-memory rate limiter for auth & contact endpoints
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= maxRequests) {
    return false;
  }
  bucket.count += 1;
  return true;
}
