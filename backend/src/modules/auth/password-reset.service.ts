import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';
import { ApiError } from '../../utils/ApiError.js';
import { hashPassword, hashToken, newToken } from './auth.crypto.js';
import * as repository from './auth.repository.js';

const resetLifetimeMs = 30 * 60_000;
const resendCooldownMs = 60_000;

export async function requestPasswordReset(email: string) {
  const { PASSWORD_RESET_ORIGIN: origin, RESEND_FROM_EMAIL: from, RESEND_API_KEY: apiKey } = env;
  if (!origin || !from || !apiKey)
    throw new ApiError(503, 'Password reset is temporarily unavailable.');

  const token = newToken();
  const now = Date.now();
  const claim = await repository.issuePasswordReset(
    email,
    hashToken(token),
    new Date(now + resetLifetimeMs),
    new Date(now + resetLifetimeMs - resendCooldownMs),
  );
  if (!claim.count) return;

  const url = new URL('/reset-password', origin);
  url.hash = new URLSearchParams({ token }).toString();
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [email],
        subject: 'Reset your My Carer password',
        text: `Open this link to choose a new password:\n\n${url}\n\nThis link expires in 30 minutes. If you did not request a password reset, you can ignore this email.`,
      }),
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok)
      logger.warn({ statusCode: response.status }, 'Resend rejected password reset email');
  } catch {
    logger.warn('Password reset email request to Resend failed');
  }
}

export async function verifyPasswordReset(token: string) {
  const user = await repository.findPasswordReset(hashToken(token));
  if (!user) throw repository.invalidPasswordReset();
}

export async function resetPassword(token: string, newPassword: string) {
  const tokenHash = hashToken(token);
  const user = await repository.findPasswordReset(tokenHash);
  if (!user) throw repository.invalidPasswordReset();
  await repository.replacePassword(
    user.id,
    await hashPassword(newPassword),
    user.passwordHash,
    tokenHash,
  );
}
