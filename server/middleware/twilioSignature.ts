import type { NextFunction, Request, Response } from 'express';
import twilio from 'twilio';
import { verifyToken } from '../services/auth';

// Guards every /api/twilio route. Requests are accepted when either:
//   1. they carry a valid X-Twilio-Signature (real Twilio webhook), or
//   2. they carry a valid Bearer session token (dashboard client calling
//      /api/twilio/active-calls, /voice-config, /transcript, /hangup...).
//
// When TWILIO_AUTH_TOKEN is not configured (e.g. local development without
// keys) signature validation is skipped with a warning so the app remains
// testable; dashboard calls still require the session token.
export function twilioSignature(req: Request, res: Response, next: NextFunction) {
  // Dashboard client with a valid session token.
  const header = req.headers.authorization || '';
  const bearer = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (bearer && verifyToken(bearer)) {
    return next();
  }

  const authToken = process.env.TWILIO_AUTH_TOKEN;
  if (!authToken) {
    console.warn('⚠️  TWILIO_AUTH_TOKEN not set — skipping Twilio webhook signature validation.');
    return next();
  }

  const signature = req.headers['x-twilio-signature'];
  if (typeof signature !== 'string') {
    return res.status(403).send('Missing X-Twilio-Signature');
  }

  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol;
  const url = `${proto}://${req.get('host')}${req.originalUrl}`;
  const params = req.body && typeof req.body === 'object' ? req.body : {};

  if (!twilio.validateRequest(authToken, signature, url, params)) {
    console.warn(`🚫 Rejected unverified Twilio webhook: ${url}`);
    return res.status(403).send('Invalid Twilio signature');
  }

  next();
}
