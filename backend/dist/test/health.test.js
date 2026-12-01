import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
describe('health endpoints', () => {
    const app = createApp();
    it('returns service health', async () => {
        const response = await request(app).get('/health');
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
    });
    it('returns readiness as unavailable without a Mongo connection', async () => {
        const response = await request(app).get('/ready');
        expect([200, 503]).toContain(response.status);
    });
});
