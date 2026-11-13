import { z } from 'zod';

export const corsOriginsSchema = z.string().transform((value, ctx) => {
  const origins = value.split(',').map((origin) => origin.trim());
  if (origins.some((origin) => {
    try {
      const url = new URL(origin);
      return !['http:', 'https:'].includes(url.protocol) || url.origin !== origin;
    } catch {
      return true;
    }
  })) {
    ctx.addIssue({ code: 'custom', message: 'CORS_ORIGINS deve conter origens HTTP(S) separadas por vírgulas' });
    return z.NEVER;
  }
  return origins;
});
