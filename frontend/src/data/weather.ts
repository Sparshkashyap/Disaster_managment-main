import type { WeatherReading, HazardWarning } from '@/types';

export const mockWeather: WeatherReading[] = [
  {
    id: 'w1',
    location: { lat: 27.4924, lng: 77.6737, label: 'Mathura, UP' },
    temperature: 24,
    rainfall: 62,
    windSpeed: 28,
    floodRisk: 'severe',
    condition: 'Heavy Rain',
    at: '2026-11-24T07:30:00+05:30',
  },
  {
    id: 'w2',
    location: { lat: 19.076, lng: 72.8777, label: 'Mumbai, MH' },
    temperature: 29,
    rainfall: 5,
    windSpeed: 18,
    floodRisk: 'low',
    condition: 'Hazy',
    at: '2026-11-24T07:30:00+05:30',
  },
  {
    id: 'w3',
    location: { lat: 13.0827, lng: 80.2707, label: 'Chennai, TN' },
    temperature: 27,
    rainfall: 45,
    windSpeed: 35,
    floodRisk: 'high',
    condition: 'Thunderstorms',
    at: '2026-11-24T07:30:00+05:30',
  },
  {
    id: 'w4',
    location: { lat: 20.2961, lng: 85.8245, label: 'Bhubaneswar, OD' },
    temperature: 26,
    rainfall: 38,
    windSpeed: 65,
    floodRisk: 'high',
    condition: 'Cyclonic Storm Approaching',
    at: '2026-11-24T07:30:00+05:30',
  },
  {
    id: 'w5',
    location: { lat: 30.3165, lng: 78.0322, label: 'Dehradun, UK' },
    temperature: 14,
    rainfall: 12,
    windSpeed: 15,
    floodRisk: 'moderate',
    condition: 'Partly Cloudy',
    at: '2026-11-24T07:30:00+05:30',
  },
  {
    id: 'w6',
    location: { lat: 28.6139, lng: 77.209, label: 'Delhi NCR' },
    temperature: 22,
    rainfall: 0,
    windSpeed: 10,
    floodRisk: 'low',
    condition: 'Clear',
    at: '2026-11-24T07:30:00+05:30',
  },
];

export const mockHazardWarnings: HazardWarning[] = [
  {
    id: 'h1',
    title: 'Cyclone Alert — Coastal Odisha',
    level: 'warning',
    area: 'Puri, Ganjam, Khordha coastal districts',
    description:
      'Cyclonic storm approaching coast. Fishermen advised not to venture into sea. Evacuation of low-lying areas recommended.',
    issuedAt: '2026-11-24T03:00:00+05:30',
    expiresAt: '2026-11-25T18:00:00+05:30',
  },
  {
    id: 'h2',
    title: 'Flood Watch — Mathura & Agra',
    level: 'watch',
    area: 'Yamuna river banks, Mathura district',
    description:
      'River above warning level. Residents near banks advised to move to higher ground. Monitoring in progress.',
    issuedAt: '2026-11-24T05:00:00+05:30',
    expiresAt: '2026-11-25T12:00:00+05:30',
  },
  {
    id: 'h3',
    title: 'Landslide Alert — Uttarakhand Hills',
    level: 'alert',
    area: 'Mussoorie–Dehradun highway and surrounding hills',
    description:
      'Heavy rainfall increases landslide risk. Avoid hill travel at night. SDRF teams on standby.',
    issuedAt: '2026-11-24T04:00:00+05:30',
    expiresAt: '2026-11-25T06:00:00+05:30',
  },
];

export const mockWeatherHistory = [
  { day: 'Mon', rainfall: 12, temperature: 28 },
  { day: 'Tue', rainfall: 8, temperature: 30 },
  { day: 'Wed', rainfall: 22, temperature: 27 },
  { day: 'Thu', rainfall: 45, temperature: 25 },
  { day: 'Fri', rainfall: 62, temperature: 24 },
  { day: 'Sat', rainfall: 38, temperature: 25 },
  { day: 'Sun', rainfall: 55, temperature: 23 },
];
