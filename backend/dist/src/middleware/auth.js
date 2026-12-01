import { verifyAccessToken } from '../auth/JwtAuthProvider.js';
import { AppError } from '../utils/errors.js';
export function requireAuth(req, _res, next) {
    const authenticated = req;
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer '))
        throw new AppError(401, 'Authentication required', 'UNAUTHORIZED');
    try {
        authenticated.auth = verifyAccessToken(header.slice(7));
        next();
    }
    catch {
        throw new AppError(401, 'Invalid or expired access token', 'UNAUTHORIZED');
    }
}
export function requireRole(...roles) {
    return (req, _res, next) => {
        const authenticated = req;
        if (!authenticated.auth)
            throw new AppError(401, 'Authentication required', 'UNAUTHORIZED');
        if (!roles.includes(authenticated.auth.role))
            throw new AppError(403, 'You do not have permission for this operation', 'FORBIDDEN');
        next();
    };
}
