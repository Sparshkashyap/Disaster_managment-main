function sanitizeValue(value) {
    if (!value || typeof value !== 'object')
        return;
    if (Array.isArray(value)) {
        for (const item of value)
            sanitizeValue(item);
        return;
    }
    const record = value;
    for (const key of Object.keys(record)) {
        if (key.startsWith('$') || key.includes('.')) {
            delete record[key];
        }
        else {
            sanitizeValue(record[key]);
        }
    }
}
export const mongoSanitize = (req, _res, next) => {
    sanitizeValue(req.body);
    sanitizeValue(req.params);
    sanitizeValue(req.query);
    next();
};
