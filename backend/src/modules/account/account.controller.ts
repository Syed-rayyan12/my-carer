import { asyncHandler } from '../../utils/asyncHandler.js';
import { getAccount } from './account.service.js';
export const get = asyncHandler(async (req, res) => {
  res.json({ data: await getAccount(req.auth!.user.id) });
});

import * as service from './account.service.js';
import { profileSchema } from './account.validation.js';
import { uploadSchema } from '../uploads/uploads.validation.js';
import { z } from 'zod';
const profilePhotoSchema = uploadSchema.omit({ purpose: true }).extend({
  type: z.enum(['image/jpeg', 'image/png']),
});
export const profile = asyncHandler(async (req, res) => {
  res.json({ status: 'success', data: await service.getProfile(req.auth!.user.id) });
});
export const saveProfile = asyncHandler(async (req, res) => {
  res.json({
    status: 'success',
    data: await service.saveProfile(req.auth!.user.id, profileSchema.parse(req.body)),
  });
});
export const saveProfilePhoto = asyncHandler(async (req, res) => {
  const data = await service.saveProfilePhoto(req.auth!.user.id, profilePhotoSchema.parse(req.body));
  res.status(201).json({ data });
});
export const removeProfilePhoto = asyncHandler(async (req, res) => {
  res.json({ data: await service.removeProfilePhoto(req.auth!.user.id) });
});
