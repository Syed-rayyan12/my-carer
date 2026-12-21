import { Router } from 'express';
import { requireAuth, requireRole } from '../auth/auth.middleware.js';
import * as controller from './caregivers.public.controller.js';
export const caregiversPublicRouter = Router();
caregiversPublicRouter.get('/directory', controller.getDirectory);
caregiversPublicRouter.get('/directory/:id/references/:referenceId/document', requireAuth, requireRole('CARE_SEEKER'), controller.getReferenceDocument);
caregiversPublicRouter.get('/directory/:id', controller.getDirectoryProfile);
