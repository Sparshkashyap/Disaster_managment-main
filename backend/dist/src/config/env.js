import 'dotenv/config';
import { z } from 'zod';
const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(5000),
    MONGODB_URI: z.string().default('mongodb://localhost:27018/disastercloud'),
    CORS_ORIGINS: z.string().default('http://localhost:5173'),
    JWT_ACCESS_SECRET: z.string().default('development-access-secret-change-me-32'),
    JWT_REFRESH_SECRET: z.string().default('development-refresh-secret-change-me-32'),
    JWT_ACCESS_TTL: z.string().default('15m'),
    JWT_REFRESH_TTL: z.string().default('7d'),
    COOKIE_SECURE: z.enum(['true', 'false']).default('false'),
    ALLOW_ADMIN_SELF_REGISTER: z.enum(['true', 'false']).default('false'),
    SEED_CITIZEN_PASSWORD: z.string().optional(),
    SEED_RESPONSER_PASSWORD: z.string().optional(),
    SEED_ADMIN_PASSWORD: z.string().optional(),
    OPENWEATHER_API_KEY: z.string().optional(),
    OPENWEATHER_BASE_URL: z.string().url().default('https://api.openweathermap.org/data/2.5'),
    AI_SERVICE_URL: z.string().url().default('http://localhost:8000'),
    STORAGE_PROVIDER: z.enum(['local', 's3']).default('local'),
    LOCAL_UPLOAD_DIR: z.string().default('./uploads'),
    S3_BUCKET: z.string().optional(),
    S3_REGION: z.string().optional(),
}).superRefine((value, ctx) => {
    if (value.NODE_ENV === 'production') {
        if (value.JWT_ACCESS_SECRET.includes('development') || value.JWT_ACCESS_SECRET.length < 32) {
            ctx.addIssue({ code: 'custom', path: ['JWT_ACCESS_SECRET'], message: 'A strong JWT_ACCESS_SECRET is required in production' });
        }
        if (value.JWT_REFRESH_SECRET.includes('development') || value.JWT_REFRESH_SECRET.length < 32) {
            ctx.addIssue({ code: 'custom', path: ['JWT_REFRESH_SECRET'], message: 'A strong JWT_REFRESH_SECRET is required in production' });
        }
    }
});
export const env = envSchema.parse(process.env);
export const corsOrigins = env.CORS_ORIGINS.split(',').map((origin) => origin.trim());
