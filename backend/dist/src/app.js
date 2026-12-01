import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import { corsOrigins, env } from './config/env.js';
import { logger } from './config/logger.js';
import { errorHandler } from './middleware/errorHandler.js';
import { mongoSanitize } from './middleware/mongoSanitize.js';
import { healthRoutes } from './routes/healthRoutes.js';
import { authRoutes } from './routes/authRoutes.js';
import { incidentRoutes } from './routes/incidentRoutes.js';
import { userRoutes } from './routes/userRoutes.js';
import { responderRoutes } from './routes/responderRoutes.js';
import { resourceRoutes } from './routes/resourceRoutes.js';
import { notificationRoutes, alertRoutes } from './routes/notificationRoutes.js';
import { dashboardRoutes, analyticsRoutes } from './routes/dashboardRoutes.js';
import { weatherRoutes } from './routes/weatherRoutes.js';
import { assessmentRoutes } from './routes/assessmentRoutes.js';
import { uploadRoutes } from './routes/uploadRoutes.js';
export function createApp() {
    const app = express();
    app.disable('x-powered-by');
    app.use(helmet());
    app.use(compression());
    app.use(cookieParser());
    app.use(cors({
        origin(origin, callback) {
            if (!origin || corsOrigins.includes(origin))
                callback(null, true);
            else
                callback(new Error('Origin is not allowed by CORS'));
        },
        credentials: true,
    }));
    app.use(express.json({ limit: '1mb' }));
    app.use(mongoSanitize);
    app.use(pinoHttp({ logger, redact: ['req.headers.authorization', 'req.headers.cookie'] }));
    app.use(rateLimit({
        windowMs: 15 * 60 * 1000,
        limit: env.NODE_ENV === 'test' ? 1000 : 300,
        standardHeaders: 'draft-8',
        legacyHeaders: false,
    }));
    app.use('/', healthRoutes);
    app.use('/api/v1/auth', authRoutes);
    app.use('/api/v1/incidents', incidentRoutes);
    app.use('/api/v1/users', userRoutes);
    app.use('/api/v1/responders', responderRoutes);
    app.use('/api/v1/resources', resourceRoutes);
    app.use('/api/v1/notifications', notificationRoutes);
    app.use('/api/v1/alerts', alertRoutes);
    app.use('/api/v1/dashboard', dashboardRoutes);
    app.use('/api/v1/analytics', analyticsRoutes);
    app.use('/api/v1/weather', weatherRoutes);
    app.use('/api/v1/assessments', assessmentRoutes);
    app.use('/api/v1/uploads', uploadRoutes);
    app.use('/api/v1', (_req, res) => {
        res.status(404).json({ success: false, data: null, message: 'API route not implemented', error: 'NOT_FOUND' });
    });
    app.use(errorHandler);
    return app;
}
