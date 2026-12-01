export function idOf(value) {
    if (value && typeof value === 'object' && '_id' in value)
        return String(value._id);
    return String(value);
}
export function geoFromDb(location) {
    return location?.coordinates
        ? { lat: location.coordinates[1], lng: location.coordinates[0], label: location.label ?? '' }
        : { lat: 0, lng: 0, label: '' };
}
export function dateToIso(value) {
    if (value instanceof Date)
        return value.toISOString();
    return value ? new Date(String(value)).toISOString() : new Date(0).toISOString();
}
export function toObject(document) {
    return typeof document.toObject === 'function' ? document.toObject() : document;
}
