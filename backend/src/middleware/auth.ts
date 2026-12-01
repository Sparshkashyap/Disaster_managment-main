import type { NextFunction, Request, Response } from 'express';
import { verifyAccessToken, type AuthIdentity } from '../auth/JwtAuthProvider.js';
import { AppError } from '../utils/errors.js';

export type AuthenticatedRequest = Request & { auth?: AuthIdentity };

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const authenticated = req as AuthenticatedRequest;
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) throw new AppError(401, 'Authentication required', 'UNAUTHORIZED');
  try {
    authenticated.auth = verifyAccessToken(header.slice(7));
    next();
  } catch {
    throw new AppError(401, 'Invalid or expired access token', 'UNAUTHORIZED');
  }
}

export function requireRole(...roles: AuthIdentity['role'][]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const authenticated = req as AuthenticatedRequest;
    if (!authenticated.auth) throw new AppError(401, 'Authentication required', 'UNAUTHORIZED');
    if (!roles.includes(authenticated.auth.role)) throw new AppError(403, 'You do not have permission for this operation', 'FORBIDDEN');
    next();
  };
}
