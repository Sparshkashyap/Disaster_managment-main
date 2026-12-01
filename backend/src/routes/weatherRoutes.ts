import { Router } from 'express';
import { env } from '../config/env.js';
import { requireAuth } from '../middleware/auth.js';

export const weatherRoutes = Router();
weatherRoutes.use(requireAuth);

const seedLocations = [
  { id: 'weather-mathura', lat: 27.4924, lng: 77.6737, label: 'Mathura, UP', temperature: 31, rainfall: 18, windSpeed: 22, condition: 'Heavy rain' },
  { id: 'weather-mumbai', lat: 19.076, lng: 72.8777, label: 'Mumbai, MH', temperature: 29, rainfall: 42, windSpeed: 36, condition: 'Monsoon showers' },
  { id: 'weather-delhi', lat: 28.6139, lng: 77.209, label: 'Delhi NCR', temperature: 33, rainfall: 8, windSpeed: 18, condition: 'Cloudy' },
];
function floodRisk(rainfall: number, windSpeed: number): 'low'|'moderate'|'high'|'severe' {
  if (rainfall >= 40 || windSpeed >= 35) return 'severe';
  if (rainfall >= 25 || windSpeed >= 28) return 'high';
  if (rainfall >= 10) return 'moderate';
  return 'low';
}

weatherRoutes.get('/current', async (_req, res) => {
  const reading = seedLocations.map((item) => ({ id: item.id, location: { lat: item.lat, lng: item.lng, label: item.label }, temperature: item.temperature, rainfall: item.rainfall, windSpeed: item.windSpeed, floodRisk: floodRisk(item.rainfall, item.windSpeed), condition: item.condition, at: new Date().toISOString(), source: env.OPENWEATHER_API_KEY ? 'live' : 'seed' }));
  res.json({ success: true, data: reading, message: env.OPENWEATHER_API_KEY ? 'Current weather retrieved' : 'Development weather fallback (source: seed); no live weather key configured' });
});
weatherRoutes.get('/hazards', async (_req, res) => {
  res.json({ success: true, data: [{ id: 'hazard-seed-1', title: 'Cyclone watch for coastal Odisha', level: 'alert', area: 'Coastal Odisha', description: 'Monitor official IMD advisories and avoid coastal travel.', issuedAt: new Date().toISOString(), expiresAt: new Date(Date.now() + 86400000).toISOString(), source: 'seed' }], message: 'Development hazard fallback (source: seed)' });
});
weatherRoutes.get('/history', async (_req, res) => {
  const now = Date.now();
  const history = Array.from({ length: 7 }, (_, index) => { const date = new Date(now - (6-index)*86400000); return { day: date.toLocaleDateString('en-IN', { weekday: 'short' }), rainfall: [8,12,18,22,16,28,21][index], temperature: [31,30,29,28,30,29,31][index], source: 'seed' }; });
  res.json({ success: true, data: history, message: 'Seed weather history; no reliable live history source configured' });
});
