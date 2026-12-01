import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { AppError } from '../utils/errors.js';

export function errorHandler(error: unknown, _req: Request, res: Response, next: NextFunction) {
  void next;

  if (error instanceof ZodError) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of error.issues) {
      const key = issue.path.join('.') || 'body';
      fieldErrors[key] = [...(fieldErrors[key] ?? []), issue.message];
    }
    return res.status(400).json({ success: false, data: null, message: 'Validation failed', error: 'VALIDATION_ERROR', fieldErrors });
  }

  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      success: false,
      data: null,
      message: error.message,
      error: error.code,
      ...(error.fieldErrors ? { fieldErrors: error.fieldErrors } : {}),
    });
  }

  logger.error(error);

  const message = env.NODE_ENV === 'production' ? 'An unexpected server error occurred' : 'An unexpected server error occurred';
  return res.status(500).json({ success: false, data: null, message, error: 'INTERNAL_ERROR' });
}
