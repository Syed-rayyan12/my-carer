import { z } from 'zod';
import { emailSchema, passwordSchema } from './auth.validation.js';

const resetToken = z.string().regex(/^[a-f0-9]{64}$/, 'Invalid password reset link');
export const forgotPasswordSchema = z.strictObject({ email: emailSchema });
export const verifyResetSchema = z.strictObject({ token: resetToken });
export const resetPasswordSchema = verifyResetSchema
  .extend({ newPassword: passwordSchema, confirmPassword: z.string().max(128) })
  .refine((input) => input.newPassword === input.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });
export const passwordChangeSchema = z
  .strictObject({
    currentPassword: z.string().min(1).max(128),
    newPassword: passwordSchema,
    confirmPassword: z.string().max(128),
  })
  .refine((input) => input.newPassword === input.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })
  .refine((input) => input.currentPassword !== input.newPassword, {
    path: ['newPassword'],
    message: 'Choose a different password',
  });
