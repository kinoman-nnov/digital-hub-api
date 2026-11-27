import * as z from 'zod';
import crypto from 'node:crypto';

export const SessionDbSchema = z.object({
  id: z.uuid().default(() => crypto.randomUUID()),
  jti: z.uuid(),
  userId: z.string().min(1),
  tokenHash: z.string().length(64),
  userAgent: z.string().default('Unknown'),
  ip: z.string().default('Unknown'),
  isRevoked: z.boolean().default(false),
  createdAt: z.iso.datetime().default(() => new Date().toISOString()),
  updatedAt: z.iso.datetime().default(() => new Date().toISOString()),
  expiresAt: z.iso.datetime(),
});