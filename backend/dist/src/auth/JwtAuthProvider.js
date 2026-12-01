import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
export function signAccessToken(identity) {
    return jwt.sign(identity, env.JWT_ACCESS_SECRET, { expiresIn: env.JWT_ACCESS_TTL });
}
export function signRefreshToken() {
    return crypto.randomBytes(48).toString('base64url');
}
export function hashToken(token) {
    return crypto.createHash('sha256').update(token).digest('hex');
}
export function verifyAccessToken(token) {
    return jwt.verify(token, env.JWT_ACCESS_SECRET);
}
