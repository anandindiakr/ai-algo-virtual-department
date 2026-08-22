import { createHmac, randomBytes, timingSafeEqual } from 'crypto';
import type { NextFunction, Request, Response } from 'express';

const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

// Tokens are HMAC-signed so they cannot be forged without the secret.
// Prefer a stable AUTH_SECRET in production; without it a random secret is
// generated at boot, which is still unforgeable but invalidates sessions
// whenever the server restarts.
const secret = process.env.AUTH_SECRET || randomBytes(32).toString('hex');

export interface AuthUser {
  sub: string;
}

export function getCredentials(): { username: string; password: string } {
  return {
    username: process.env.AUTH_USERNAME || 'admin',
    password: process.env.AUTH_PASSWORD || 'admin',
  };
}

export function usingDefaultCredentials(): boolean {
  return !process.env.AUTH_USERNAME || !process.env.AUTH_PASSWORD;
}

function sign(payload: string): string {
  return createHmac('sha256', secret).update(payload).digest('hex');
}

export function createToken(username: string): string {
  const payload = Buffer.from(
    JSON.stringify({ sub: username, exp: Date.now() + TOKEN_TTL_MS })
  ).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

export function verifyToken(token: string): AuthUser | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, signature] = parts;
  const expected = Buffer.from(sign(payload));
  const actual = Buffer.from(signature);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return null;
  }
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (typeof data.sub !== 'string' || typeof data.exp !== 'number' || Date.now() > data.exp) {
      return null;
    }
    return { sub: data.sub };
  } catch {
    return null;
  }
}

// Express middleware: rejects requests without a valid Bearer token.
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  const user = token ? verifyToken(token) : null;
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  (req as any).user = user.sub;
  next();
}

// Extract and validate a token passed as ?token= query param (used by the
// dashboard WebSocket, which cannot send Authorization headers).
export function getTokenFromQuery(url: string): string | null {
  try {
    const params = new URLSearchParams((url.split('?')[1] || '').replace(/^\//, ''));
    const token = params.get('token') || '';
    return token && verifyToken(token) ? token : null;
  } catch {
    return null;
  }
}
