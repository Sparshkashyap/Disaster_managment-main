import crypto from 'node:crypto';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.js';

export interface AuthIdentity { id: string; role: 'citizen' | 'responder' | 'admin'; name: string }

export function signAccessToken(identity: AuthIdentity): string {
  return jwt.sign(identity, env.JWT_ACCESS_SECRET, { expiresIn: env.JWT_ACCESS_TTL as SignOptions['expiresIn'] });
}

export function signRefreshToken(): string {
  return crypto.randomBytes(48).toString('base64url');
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function verifyAccessToken(token: string): AuthIdentity {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as AuthIdentity;
}
