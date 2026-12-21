import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiError } from '../../utils/ApiError.js';
import { requireRole } from '../auth/auth.middleware.js';
import { requireFeature } from '../membership/plans.js';
import { deleteUnusedCaregiverUpload, readUpload, storeFile } from './uploads.repository.js';
import { uploadSchema, validateFile } from './uploads.validation.js';
import { isCurrentSeekerPhoto } from '../account/account.repository.js';

export const uploadsRouter = Router();
export const profilePhotosRouter = Router();
uploadsRouter.post('/uploads', requireRole('CAREGIVER'), asyncHandler(async (req, res) => {
  const data = uploadSchema.parse(req.body);
  await requireFeature(req.auth!.user.id, data.purpose === 'photo' ? 'bio'
    : data.purpose === 'qualification' ? 'qualifications' : 'basicProfile');
  const bytes = validateFile(data);
  const id = randomUUID();
  await storeFile({ id, userId: req.auth!.user.id, name: data.name, type: data.type,
    purpose: data.purpose, createdAt: new Date().toISOString() }, bytes);
  res.status(201).json({ data: { id, name: data.name, type: data.type,
    url: `/api/platform/${data.purpose === 'photo' ? 'profile-photos' : 'uploads'}/${id}` } });
}));
uploadsRouter.get('/uploads/:id', asyncHandler(async (req, res) => {
  const { user } = req.auth!;
  const file = await readUpload(z.uuid().parse(req.params.id), (meta) => meta.userId === user.id || user.role === 'ADMIN');
  if (!file) throw new ApiError(404, 'File not found');
  res.set({ 'Content-Type': file.meta.type, 'Cache-Control': 'no-store, private',
    'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(file.meta.name)}`,
    'Content-Security-Policy': "sandbox; default-src 'none'", 'X-Content-Type-Options': 'nosniff' });
  res.send(file.bytes);
}));
uploadsRouter.delete('/uploads/:id', requireRole('CAREGIVER'), asyncHandler(async (req, res) => {
  const id = z.uuid().parse(req.params.id);
  const deleted = await deleteUnusedCaregiverUpload(id, req.auth!.user.id);
  if (!deleted) throw new ApiError(404, 'Unused caregiver document not found');
  res.json({ data: { deleted: true } });
}));
profilePhotosRouter.get('/profile-photos/:id', asyncHandler(async (req, res) => {
  const id = z.uuid().parse(req.params.id);
  const file = await readUpload(id, (meta) => meta.purpose === 'photo' || meta.purpose === 'seeker-photo');
  if (!file) throw new ApiError(404, 'Photo not found');
  const seekerPhoto = file.meta.purpose === 'seeker-photo';
  if (seekerPhoto && !(await isCurrentSeekerPhoto(file.meta.userId, id)))
    throw new ApiError(404, 'Photo not found');
  res.set({ 'Content-Type': file.meta.type, 'Cache-Control': seekerPhoto ? 'no-store' : 'public, max-age=3600',
    'X-Content-Type-Options': 'nosniff' });
  res.send(file.bytes);
}));
