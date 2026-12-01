import mongoose from 'mongoose';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

let replset: MongoMemoryReplSet;

beforeAll(async () => {
  replset = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  await mongoose.connect(replset.getUri('disastercloud_test'));
});

afterAll(async () => {
  await mongoose.disconnect();
  await replset.stop();
});

describe('authentication', () => {
  const app = createApp();

  it('registers a citizen and rejects an invalid login', async () => {
    const register = await request(app).post('/api/v1/auth/register').send({
      name: 'Test Citizen', email: 'test.citizen@example.in', password: 'password123', role: 'citizen',
    });
    expect(register.status).toBe(201);
    expect(register.body.data.user.role).toBe('citizen');
    expect(register.body.data.accessToken).toBeTypeOf('string');

    const login = await request(app).post('/api/v1/auth/login').send({ email: 'test.citizen@example.in', password: 'wrong-password' });
    expect(login.status).toBe(401);
  });

  it('logs in a registered citizen', async () => {
    const login = await request(app).post('/api/v1/auth/login').send({ email: 'test.citizen@example.in', password: 'password123' });
    expect(login.status).toBe(200);
    expect(login.body.data.user.email).toBe('test.citizen@example.in');
  });
});
