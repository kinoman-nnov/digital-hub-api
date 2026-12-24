import * as z from 'zod';

export const SessionDbSchema = z.object({
  id: z.union([z.number(), z.string()]),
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