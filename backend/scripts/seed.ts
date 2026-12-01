import crypto from 'node:crypto';
import * as bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { env } from '../src/config/env.js';
import { UserModel } from '../src/models/User.js';
import { IncidentModel } from '../src/models/Incident.js';
import { ResourceModel } from '../src/models/Resource.js';
import { ActivityModel } from '../src/models/Activity.js';
import { AlertModel } from '../src/models/Alert.js';
import { NotificationModel } from '../src/models/Notification.js';

const reset = process.argv.includes('--reset');

async function seed() {
  await connectDatabase();
  if (reset) {
    await Promise.all([UserModel.deleteMany({}), IncidentModel.deleteMany({}), ResourceModel.deleteMany({}), ActivityModel.deleteMany({}), AlertModel.deleteMany({}), NotificationModel.deleteMany({})]);
  }

  const passwords = {
    citizen: env.SEED_CITIZEN_PASSWORD || crypto.randomBytes(12).toString('base64url'),
    responder: env.SEED_RESPONSER_PASSWORD || crypto.randomBytes(12).toString('base64url'),
    admin: env.SEED_ADMIN_PASSWORD || crypto.randomBytes(12).toString('base64url'),
  };

  async function upsertUser(data: Record<string, unknown>, password: string) {
    const existing = await UserModel.findOne({ email: data.email as string });
    if (existing) return existing;
    return UserModel.create({ ...data, passwordHash: await bcrypt.hash(password, 10) });
  }

  const citizen = await upsertUser({ name: 'Aarav Sharma', email: 'citizen@demo.in', role: 'citizen', phone: '+91 98765 43210', locationLabel: 'Mathura, UP', active: true, approved: true }, passwords.citizen);
  const responder = await upsertUser({ name: 'Inspector Priya Nair', email: 'responder@demo.in', role: 'responder', phone: '+91 99887 76655', agency: 'NDRF', specialization: 'Flood Rescue', availability: 'available', locationLabel: 'Delhi NCR', active: true, approved: true, responderProfile: { agency: 'NDRF', specialization: 'Flood Rescue', availability: 'available', location: { type: 'Point', coordinates: [77.209, 28.6139], label: 'Delhi NCR' }, rating: 4.8 } }, passwords.responder);
  const admin = await upsertUser({ name: 'Rajesh Kumar (Admin)', email: 'admin@demo.in', role: 'admin', agency: 'NDMA', locationLabel: 'New Delhi', active: true, approved: true }, passwords.admin);

  const responder2 = await upsertUser({ name: 'Capt. Vikram Singh', email: 'vikram@ndrf.gov.in', role: 'responder', phone: '+91 98123 45678', agency: 'NDRF', specialization: 'Urban Search & Rescue', availability: 'busy', active: true, approved: true, responderProfile: { agency: 'NDRF', specialization: 'Urban Search & Rescue', availability: 'busy', location: { type: 'Point', coordinates: [72.8777, 19.076], label: 'Mumbai, MH' }, rating: 4.6 } }, crypto.randomBytes(16).toString('base64url'));
  await upsertUser({ name: 'Dr. Ananya Reddy', email: 'ananya@108.gov.in', role: 'responder', phone: '+91 90909 80808', agency: '108 Ambulance Service', specialization: 'Emergency Medical', availability: 'off_duty', active: true, approved: false, responderProfile: { agency: '108 Ambulance Service', specialization: 'Emergency Medical', availability: 'off_duty', location: { type: 'Point', coordinates: [80.2707, 13.0827], label: 'Chennai, TN' }, rating: 0 } }, crypto.randomBytes(16).toString('base64url'));
  await upsertUser({ name: 'Meera Iyer', email: 'meera@example.in', role: 'citizen', phone: '+91 97000 12345', locationLabel: 'Guwahati, Assam', active: true, approved: true }, crypto.randomBytes(16).toString('base64url'));

  if (await IncidentModel.countDocuments() === 0) {
    await IncidentModel.insertMany([
      { code: 'DC-2026-001', title: 'Severe flooding in Mathura', description: 'Major waterlogging and residents require evacuation assistance.', category: 'flood', severity: 'critical', status: 'assigned', location: { type: 'Point', coordinates: [77.6737, 27.4924], label: 'Mathura, UP' }, reportedBy: citizen._id, reportedByName: citizen.name, reportedAt: new Date('2026-11-24T06:15:00+05:30'), assignedResponderId: responder._id, resourceIds: [], statusHistory: [{ id: 'seed-s1', status: 'reported', note: 'Incident reported', at: new Date('2026-11-24T06:15:00+05:30'), by: citizen.name }] },
      { code: 'DC-2026-002', title: 'Landslide on Mussoorie road', description: 'Debris blocks the main mountain road and traffic is halted.', category: 'landslide', severity: 'high', status: 'on_site', location: { type: 'Point', coordinates: [78.0322, 30.3165], label: 'Mussoorie Road, Uttarakhand' }, reportedBy: citizen._id, reportedByName: citizen.name, reportedAt: new Date('2026-11-24T04:30:00+05:30'), assignedResponderId: responder2._id, resourceIds: [], statusHistory: [{ id: 'seed-s2', status: 'reported', note: 'Incident reported', at: new Date('2026-11-24T04:30:00+05:30'), by: citizen.name }] },
      { code: 'DC-2026-003', title: 'Factory fire in Mumbai Port Zone', description: 'Warehouse fire is producing heavy smoke near the port zone.', category: 'fire', severity: 'critical', status: 'en_route', location: { type: 'Point', coordinates: [72.8777, 19.076], label: 'Mumbai Port Zone' }, reportedBy: citizen._id, reportedByName: citizen.name, reportedAt: new Date('2026-11-23T22:00:00+05:30'), assignedResponderId: responder2._id, resourceIds: [], statusHistory: [{ id: 'seed-s3', status: 'reported', note: 'Incident reported', at: new Date('2026-11-23T22:00:00+05:30'), by: citizen.name }] },
    ]);
  }

  if (await ResourceModel.countDocuments() === 0) {
    await ResourceModel.insertMany([
      { name: 'Ambulance 108-A', type: 'ambulance', status: 'deployed', location: { type: 'Point', coordinates: [77.6737,27.4924], label: 'Mathura Civil Hospital' }, capacity: 2 },
      { name: 'Ambulance 102-B', type: 'ambulance', status: 'available', location: { type: 'Point', coordinates: [77.209,28.6139], label: 'Safdarjung Hospital, Delhi' }, capacity: 2 },
      { name: 'Fire Engine MF-04', type: 'fire_truck', status: 'deployed', location: { type: 'Point', coordinates: [72.8777,19.076], label: 'Mumbai Port Zone' }, capacity: 6 },
      { name: 'NDRF Team Bravo', type: 'rescue_team', status: 'available', location: { type: 'Point', coordinates: [77.209,28.6139], label: 'NDRF Base, Delhi' }, capacity: 15 },
    ]);
  }

  await AlertModel.updateOne({ title: 'Cyclone watch for coastal Odisha' }, { $setOnInsert: { title: 'Cyclone watch for coastal Odisha', level: 'alert', area: 'Coastal Odisha', description: 'Monitor official IMD advisories and avoid coastal travel.', issuedAt: new Date(), expiresAt: new Date(Date.now() + 86400000) } }, { upsert: true });
  await ActivityModel.updateOne({ message: 'Seeding completed' }, { $setOnInsert: { type: 'incident', message: 'Seeding completed', at: new Date() } }, { upsert: true });

  await NotificationModel.updateOne({ userId: admin._id, title: 'New responder pending approval' }, { $setOnInsert: { userId: admin._id, title: 'New responder pending approval', message: 'Dr. Ananya Reddy is awaiting approval.', type: 'info', read: false, at: new Date(), link: '/admin/users' } }, { upsert: true });

  console.log('Seed completed.');
  console.log(`citizen@demo.in = ${passwords.citizen}`);
  console.log(`responder@demo.in = ${passwords.responder}`);
  console.log(`admin@demo.in = ${passwords.admin}`);
  await disconnectDatabase();
}

seed().catch(async (error) => { console.error(error); await disconnectDatabase(); process.exit(1); });
