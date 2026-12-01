import http from 'node:http';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';

async function main() {
  const replset = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  await mongoose.connect(replset.getUri('smoke'));
  const app = createApp();
  const citizen = await request(app).post('/api/v1/auth/register').send({ name: 'Lifecycle Citizen', email: 'life@example.in', password: 'password123', role: 'citizen' });
  if (citizen.status !== 201) throw new Error('Citizen registration failed');
  const incident = await request(app).post('/api/v1/incidents').set('Authorization', `Bearer ${citizen.body.data.accessToken}`).send({ title: 'Lifecycle test incident', description: 'This description is long enough for lifecycle verification.', category: 'flood', severity: 'high', location: { lat: 28.6139, lng: 77.209, label: 'Delhi NCR' } });
  if (incident.status !== 201) throw new Error(`Incident creation failed: ${incident.status}`);
  console.log(`Smoke lifecycle reached incident creation: ${incident.body.data.code}`);
  await mongoose.disconnect(); await replset.stop();
}
main().catch((error) => { console.error(error); process.exit(1); });
