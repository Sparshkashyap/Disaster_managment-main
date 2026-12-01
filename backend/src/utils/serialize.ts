import type { Document } from 'mongoose';

export function idOf(value: unknown): string {
  if (value && typeof value === 'object' && '_id' in value) return String((value as { _id: unknown })._id);
  return String(value);
}

export function geoFromDb(location: { coordinates?: number[]; label?: string } | null | undefined) {
  return location?.coordinates
    ? { lat: location.coordinates[1], lng: location.coordinates[0], label: location.label ?? '' }
    : { lat: 0, lng: 0, label: '' };
}

export function dateToIso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  return value ? new Date(String(value)).toISOString() : new Date(0).toISOString();
}

export function toObject<T extends Document>(document: T): Record<string, unknown> {
  return typeof document.toObject === 'function' ? document.toObject() as Record<string, unknown> : document as Record<string, unknown>;
}
