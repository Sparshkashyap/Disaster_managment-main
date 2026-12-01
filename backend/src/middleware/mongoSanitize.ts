import type { NextFunction, Request, RequestHandler, Response } from 'express';

function sanitizeValue(value: unknown): void {
  if (!value || typeof value !== 'object') return;
  if (Array.isArray(value)) {
    for (const item of value) sanitizeValue(item);
    return;
  }
  const record = value as Record<string, unknown>;
  for (const key of Object.keys(record)) {
    if (key.startsWith('$') || key.includes('.')) {
      delete record[key];
    } else {
      sanitizeValue(record[key]);
    }
  }
}

export const mongoSanitize: RequestHandler = (req: Request, _res: Response, next: NextFunction) => {
  sanitizeValue(req.body);
  sanitizeValue(req.params);
  sanitizeValue(req.query);
  next();
};
