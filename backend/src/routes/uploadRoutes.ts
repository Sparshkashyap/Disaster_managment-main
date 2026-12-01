import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs/promises';
import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import { UploadModel } from '../models/Upload.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { AppError } from '../utils/errors.js';

export const uploadRoutes = Router();
uploadRoutes.use(requireAuth);

uploadRoutes.post('/presign', async (req, res) => {
  const auth = (req as AuthenticatedRequest).auth!;
  const body = z.object({ fileName: z.string().trim().min(1).max(255), contentType: z.enum(['image/jpeg','image/png','image/webp']), size: z.number().int().positive().max(5*1024*1024) }).parse(req.body);
  const key = `incidents/${auth.id}/${crypto.randomUUID()}-${path.basename(body.fileName).replace(/[^a-zA-Z0-9._-]/g,'_')}`;
  await UploadModel.create({ userId: auth.id, key, fileName: body.fileName, contentType: body.contentType, size: body.size });
  if (env.STORAGE_PROVIDER === 'local') {
    await fs.mkdir(env.LOCAL_UPLOAD_DIR, { recursive: true });
    const url = `http://localhost:${env.PORT}/api/v1/uploads/local/${encodeURIComponent(key)}`;
    return res.json({ success: true, data: { uploadUrl: url, key, url }, message: 'Local development upload location created' });
  }
  throw new AppError(503, 'S3 presigned uploads are configured but the AWS SDK adapter is not installed; no upload URL was returned', 'UPLOAD_PROVIDER_UNAVAILABLE');
});

uploadRoutes.put('/local/:key', async (req, res) => {
  void req;
  void res;
  throw new AppError(501, 'Browser direct local upload is not implemented; use a reverse-proxy or S3 in production', 'LOCAL_UPLOAD_NOT_IMPLEMENTED');
});
