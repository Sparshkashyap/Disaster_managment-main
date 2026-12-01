import mongoose from 'mongoose';
import * as bcrypt from 'bcrypt';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { UserModel } from '../src/models/User.js';
import { ResourceModel } from '../src/models/Resource.js';

let replset: MongoMemoryReplSet;

beforeAll(async () => {
  replset = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  await mongoose.connect(replset.getUri('demo_features'));
});

afterAll(async () => {
  await mongoose.disconnect();
  await replset.stop();
});

describe('three demo features', () => {
  const app = createApp();

  it('supports registration/login, incident report/map, and admin assignment/allocation', async () => {
    const citizenRegister = await request(app).post('/api/v1/auth/register').send({
      name: 'Demo Citizen', email: 'demo.citizen@example.in', password: 'Password123', role: 'citizen',
    });
    expect(citizenRegister.status).toBe(201);

    const citizenLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'demo.citizen@example.in', password: 'Password123',
    });
    expect(citizenLogin.status).toBe(200);
    const citizenToken = citizenLogin.body.data.accessToken;

    const report = await request(app).post('/api/v1/incidents').set('Authorization', `Bearer ${citizenToken}`).send({
      title: 'Flooding near the main road',
      description: 'Heavy rainfall has blocked the road and families need immediate assistance.',
      category: 'flood', severity: 'high',
      location: { lat: 28.6139, lng: 77.209, label: 'Delhi NCR' },
      affectedPeople: 40,
    });
    expect(report.status).toBe(201);

    const myIncidents = await request(app).get('/api/v1/incidents').set('Authorization', `Bearer ${citizenToken}`);
    expect(myIncidents.status).toBe(200);
    expect(myIncidents.body.data.items.some((item: { id: string }) => item.id === report.body.data.id)).toBe(true);

    const map = await request(app).get('/api/v1/incidents/map').set('Authorization', `Bearer ${citizenToken}`);
    expect(map.status).toBe(200);
    expect(map.body.data[0]).not.toHaveProperty('description');

    const adminPasswordHash = await bcrypt.hash('Admin@Demo2026', 10);
    const admin = await UserModel.create({ name: 'Demo Admin', email: 'demo.admin@example.in', passwordHash: adminPasswordHash, role: 'admin', active: true, approved: true });
    const responderPasswordHash = await bcrypt.hash('Responder@Demo2026', 10);
    const responder = await UserModel.create({
      name: 'Demo Responder', email: 'demo.responder@example.in', passwordHash: responderPasswordHash,
      role: 'responder', active: true, approved: true, availability: 'available',
      responderProfile: { agency: 'NDRF', specialization: 'Flood Rescue', availability: 'available', location: { type: 'Point', coordinates: [77.209,28.6139], label: 'Delhi NCR' }, rating: 4.8 },
    });
    const resource = await ResourceModel.create({
      name: 'Demo Rescue Boat', type: 'rescue_team', status: 'available',
      location: { type: 'Point', coordinates: [77.209,28.6139], label: 'Delhi NCR' }, capacity: 8,
    });

    const adminLogin = await request(app).post('/api/v1/auth/login').send({ email: 'demo.admin@example.in', password: 'Admin@Demo2026' });
    expect(adminLogin.status).toBe(200);
    const adminToken = adminLogin.body.data.accessToken;

    const verify = await request(app).post(`/api/v1/incidents/${report.body.data.id}/verify`).set('Authorization', `Bearer ${adminToken}`).send({});
    expect(verify.status).toBe(200);

    const assign = await request(app).post(`/api/v1/incidents/${report.body.data.id}/assign`).set('Authorization', `Bearer ${adminToken}`).send({ responderId: String(responder._id) });
    expect(assign.status).toBe(200);

    const allocate = await request(app).post(`/api/v1/incidents/${report.body.data.id}/resources`).set('Authorization', `Bearer ${adminToken}`).send({ resourceId: String(resource._id) });
    expect(allocate.status).toBe(200);

    const conflict = await request(app).post(`/api/v1/incidents/${report.body.data.id}/resources`).set('Authorization', `Bearer ${adminToken}`).send({ resourceId: String(resource._id) });
    expect([200, 409]).toContain(conflict.status);

    expect(String(admin._id)).not.toBe('');
  });
});
