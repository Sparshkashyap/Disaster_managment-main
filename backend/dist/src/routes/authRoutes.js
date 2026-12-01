/* eslint-disable @typescript-eslint/no-explicit-any */
import { Router } from 'express';
import * as bcrypt from 'bcrypt';
import crypto from 'node:crypto';
import { z } from 'zod';
import { env } from '../config/env.js';
import { hashToken, signAccessToken, signRefreshToken } from '../auth/JwtAuthProvider.js';
import { PasswordResetModel } from '../models/PasswordReset.js';
import { RefreshTokenModel } from '../models/RefreshToken.js';
import { UserModel } from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError } from '../utils/errors.js';
export const authRoutes = Router();
function serializeUser(user) {
    const responder = user.responderProfile ?? {};
    return {
        id: String(user._id), name: user.name, email: user.email, role: user.role, phone: user.phone,
        avatarUrl: user.avatarUrl, approved: user.approved, agency: user.agency,
        specialization: user.specialization,
        availability: user.availability ?? responder.availability,
        locationLabel: user.locationLabel,
        createdAt: user.createdAt instanceof Date ? user.createdAt.toISOString() : new Date(user.createdAt).toISOString(),
    };
}
async function createSession(res, user) {
    const refreshToken = signRefreshToken();
    await RefreshTokenModel.create({
        userId: user._id,
        tokenHash: hashToken(refreshToken),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });
    res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: env.COOKIE_SECURE === 'true',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    const publicUser = serializeUser(user);
    return { user: publicUser, accessToken: signAccessToken({ id: publicUser.id, role: publicUser.role, name: publicUser.name }) };
}
authRoutes.post('/register', async (req, res) => {
    const payload = z.object({
        name: z.string().trim().min(2).max(100),
        email: z.email().trim().toLowerCase(),
        password: z.string().min(8).max(72),
        role: z.enum(['citizen', 'responder', 'admin']),
        phone: z.string().max(30).optional(),
    }).parse(req.body);
    if (payload.role === 'admin' && env.ALLOW_ADMIN_SELF_REGISTER !== 'true') {
        throw new AppError(403, 'Admin self-registration is not allowed', 'FORBIDDEN');
    }
    if (await UserModel.exists({ email: payload.email })) {
        throw new AppError(409, 'An account with this email already exists', 'CONFLICT');
    }
    const passwordHash = await bcrypt.hash(payload.password, 10);
    const responder = payload.role === 'responder';
    const user = await UserModel.create({
        name: payload.name, email: payload.email, passwordHash, role: payload.role, phone: payload.phone,
        active: true, approved: responder ? false : true,
        availability: responder ? 'off_duty' : undefined,
        responderProfile: responder ? { agency: '', specialization: '', availability: 'off_duty' } : undefined,
    });
    const data = await createSession(res, user);
    res.status(201).json({ success: true, data, message: responder ? 'Registration received and pending approval' : 'Registration successful' });
});
authRoutes.post('/login', async (req, res) => {
    const { email, password } = z.object({ email: z.email(), password: z.string().min(1).max(72) }).parse(req.body);
    const user = await UserModel.findOne({ email: email.toLowerCase() }).select('+passwordHash');
    if (!user || !await bcrypt.compare(password, user.passwordHash)) {
        throw new AppError(401, 'Invalid email or password', 'UNAUTHORIZED');
    }
    if (!user.active)
        throw new AppError(403, 'This account has been deactivated', 'FORBIDDEN');
    const data = await createSession(res, user);
    res.json({ success: true, data, message: 'Login successful' });
});
authRoutes.post('/refresh', async (req, res) => {
    const supplied = req.cookies?.refreshToken;
    if (!supplied)
        throw new AppError(401, 'Refresh session missing', 'UNAUTHORIZED');
    const current = await RefreshTokenModel.findOne({ tokenHash: hashToken(supplied), revokedAt: null, expiresAt: { $gt: new Date() } });
    if (!current)
        throw new AppError(401, 'Refresh session is invalid or expired', 'UNAUTHORIZED');
    const user = await UserModel.findById(current.userId);
    if (!user || !user.active)
        throw new AppError(401, 'Account is no longer active', 'UNAUTHORIZED');
    const replacement = signRefreshToken();
    current.revokedAt = new Date();
    current.replacedByHash = hashToken(replacement);
    await current.save();
    await RefreshTokenModel.create({ userId: user._id, tokenHash: hashToken(replacement), expiresAt: new Date(Date.now() + 7 * 86400000) });
    res.cookie('refreshToken', replacement, { httpOnly: true, secure: env.COOKIE_SECURE === 'true', sameSite: 'lax', maxAge: 7 * 86400000 });
    const publicUser = serializeUser(user);
    res.json({ success: true, data: { user: publicUser, accessToken: signAccessToken({ id: publicUser.id, role: publicUser.role, name: publicUser.name }) }, message: 'Session refreshed' });
});
authRoutes.post('/logout', async (req, res) => {
    const supplied = req.cookies?.refreshToken;
    if (supplied)
        await RefreshTokenModel.updateOne({ tokenHash: hashToken(supplied) }, { $set: { revokedAt: new Date() } });
    res.clearCookie('refreshToken');
    res.json({ success: true, data: null, message: 'Logout successful' });
});
authRoutes.post('/forgot-password', async (req, res) => {
    z.object({ email: z.email() }).parse(req.body);
    const email = String(req.body.email).toLowerCase();
    const user = await UserModel.findOne({ email });
    const generic = 'If an account exists for that email, password reset instructions were sent';
    if (!user)
        return res.json({ success: true, data: { message: generic }, message: generic });
    const token = crypto.randomBytes(32).toString('base64url');
    await PasswordResetModel.create({ userId: user._id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 30 * 60 * 1000) });
    if (env.NODE_ENV !== 'production') {
        // Development only; never log reset tokens outside the development server.
        console.info(`[dev] Password reset token for ${email}: ${token}`);
    }
    res.json({ success: true, data: { message: generic }, message: generic });
});
authRoutes.post('/reset-password', async (req, res) => {
    const { token, password } = z.object({ token: z.string().min(20), password: z.string().min(8).max(72) }).parse(req.body);
    const reset = await PasswordResetModel.findOne({ tokenHash: hashToken(token), usedAt: null, expiresAt: { $gt: new Date() } });
    if (!reset)
        throw new AppError(400, 'Reset link is invalid or has expired', 'RESET_TOKEN_INVALID');
    const user = await UserModel.findById(reset.userId).select('+passwordHash');
    if (!user)
        throw new AppError(404, 'Account not found', 'NOT_FOUND');
    user.passwordHash = await bcrypt.hash(password, 10);
    await user.save();
    reset.usedAt = new Date();
    await reset.save();
    await RefreshTokenModel.updateMany({ userId: user._id, revokedAt: null }, { $set: { revokedAt: new Date() } });
    res.json({ success: true, data: null, message: 'Password reset successful' });
});
authRoutes.get('/me', requireAuth, async (req, res) => {
    const authenticated = req;
    const user = await UserModel.findById(authenticated.auth.id);
    if (!user || !user.active)
        throw new AppError(401, 'Account is no longer active', 'UNAUTHORIZED');
    res.json({ success: true, data: serializeUser(user), message: 'Authenticated user' });
});
