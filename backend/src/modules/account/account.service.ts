import { membershipAccess } from '../membership/plan-policy.js';

import * as repository from './account.repository.js';
import { ApiError } from '../../utils/ApiError.js';
import { isCareSeekerProfileComplete } from '../auth/profile-completion.js';
import type { ProfileInput } from './account.types.js';
import { randomUUID } from 'node:crypto';
import { storeFile } from '../uploads/uploads.repository.js';
import { validateFile, type uploadSchema } from '../uploads/uploads.validation.js';
import type { z } from 'zod';

export const seekerPhotoUrl = (id: string | null | undefined) =>
  id ? `/api/platform/profile-photos/${id}` : '';

export async function getProfile(userId: string) {
  const user = await repository.findUserById(userId);
  if (!user) throw new ApiError(404, 'Account not found');
  const profile = user.profile;
  return {
    firstName: user.firstName,
    lastName: user.lastName,
    photo: seekerPhotoUrl(profile?.photoId),
    accountEmail: user.email,
    email: profile?.contactEmail ?? user.email,
    phone: profile?.phone ?? '',
    dateOfBirth: profile?.dateOfBirth?.toISOString().slice(0, 10) ?? '',
    location: profile?.location ?? '',
    address: profile?.address ?? '',
    postcode: profile?.postcode ?? '',
    about: profile?.about ?? '',
    conditions: profile?.conditions ?? '',
    careNeeds: profile?.careNeeds ?? '',
    shareCareDetails: profile?.shareCareDetails ?? false,
    emergencyName: profile?.emergencyName ?? '',
    relationship: profile?.relationship ?? '',
    emergencyPhone: profile?.emergencyPhone ?? '',
    language: profile?.language ?? 'English (UK)',
    profileComplete: user.role !== 'CARE_SEEKER' || isCareSeekerProfileComplete(profile),
  };
}

export async function saveProfile(userId: string, input: ProfileInput) {
  const { firstName, lastName, email, dateOfBirth, ...profile } = input;
  // Photo changes are handled by the separate upload endpoint.
  delete profile.photo;
  await repository.updateSeekerProfile(userId, { firstName, lastName }, {
    ...profile,
    contactEmail: email || null,
    dateOfBirth: dateOfBirth ? new Date(`${dateOfBirth}T00:00:00Z`) : null,
  });
  return getProfile(userId);
}
export async function saveProfilePhoto(
  userId: string,
  input: Omit<z.infer<typeof uploadSchema>, 'purpose'>,
) {
  const bytes = validateFile({ ...input, purpose: 'photo' });
  const id = randomUUID();
  await storeFile({
    id, userId, name: input.name, type: input.type,
    purpose: 'seeker-photo', createdAt: new Date().toISOString(),
  }, bytes);
  await repository.updateSeekerPhoto(userId, id);
  return getProfile(userId);
}

export async function removeProfilePhoto(userId: string) {
  await repository.updateSeekerPhoto(userId, null);
  return getProfile(userId);
}

export async function getAccount(userId: string) {
 const membership = await repository.getAccountAccess(userId);
 const access = membershipAccess(membership);
 return { membership:membership?{...membership,plan:{id:membership.plan.id,title:membership.plan.title,category:membership.plan.category}}:null, access: { active:access.active,trial:access.trial,entitlements:access.entitlements } };
}
