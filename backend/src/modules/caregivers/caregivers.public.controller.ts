import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './caregivers.public.service.js';
export const getDirectoryProfile = asyncHandler(async (req, res) => {
  const result = await service.getDirectoryProfile({ user: req.auth?.user, body: req.body, params: req.params, query: req.query });
  res.status(result.statusCode).json(result.body);
});
export const getReferenceDocument = asyncHandler(async (req, res) => {
  const result = await service.getReferenceDocument({
    user: req.auth?.user,
    body: req.body,
    params: req.params,
    query: req.query,
  });
  res.set({ 'Content-Type': result.file.meta.type, 'Cache-Control': 'no-store, private',
    'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(result.file.meta.name)}`,
    'Content-Security-Policy': "sandbox; default-src 'none'", 'X-Content-Type-Options': 'nosniff' });
  res.send(result.file.bytes);
});
export const getDirectory = asyncHandler(async (req, res) => {
  const result = await service.getDirectory({
    user: req.auth?.user,
    body: req.body,
    params: req.params,
    query: req.query,
  });
  res.status(result.statusCode).json(result.body);
});
