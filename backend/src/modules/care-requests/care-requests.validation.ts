import { uuid } from '../shared/validation.js';
import { z } from 'zod';

import { text, detailsSchema } from '../shared/validation.js';
export const contractTypeSchema = z.enum(['Permanent', 'Temporary', 'Fixed-term']);
export const hoursUnitSchema = z.enum(['visit', 'week', 'month']);
const hoursLimits = { visit: 24, week: 168, month: 744 };
const requestDetails = detailsSchema
  .superRefine((fields, ctx) => {
    if (fields.hoursUnit === undefined && fields.hours === undefined) return;
    const unit = hoursUnitSchema.safeParse(fields.hoursUnit === undefined ? 'visit' : fields.hoursUnit);
    if (!unit.success) {
      ctx.addIssue({ code: 'custom', path: ['hoursUnit'], message: 'Choose visit, week or month' });
      return;
    }
    const max = hoursLimits[unit.data];
    const hours = typeof fields.hours === 'string' ? Number(fields.hours) : NaN;
    if (hours < 0.5 || hours > max || !Number.isInteger(hours * 2)) {
      ctx.addIssue({ code: 'custom', path: ['hours'],
        message: `Enter 0.5 to ${max} hours per ${unit.data} in half-hour steps` });
    }
  })
  .refine((fields) => fields.contractType === undefined || contractTypeSchema.safeParse(fields.contractType).success,
    { path: ['contractType'], message: 'Invalid contract type' })
  .refine((fields) => z.array(text(100)).max(30).optional().safeParse(fields.preferences).success,
    { path: ['preferences'], message: 'Choose up to 30 preferences of 1–100 characters each' });

export const requestSchema = z.strictObject({
  title: text(160),
  description: text(4000),
  location: text(120),
  budgetPence: z.number().int().min(1).max(1000000),
  fundingType: text(100),
  tasks: text(2000),
  schedule: text(2000),
  details: requestDetails.optional(),
});

export const createRequestSchema = requestSchema;
export const requestIdSchema = uuid;
export const updateRequestSchema = requestSchema
  .partial()
  .extend({ status: z.enum(['OPEN', 'CLOSED']).optional() })
  .strict();

export const requestIdQuery = z.uuid();
export const customCareTypeBodySchema = z.strictObject({
  name: z.string().trim().min(1).max(100).regex(/^[^,\r\n]+$/).transform(value => value.replace(/\s+/g, ' ')),
});
