import z from 'zod';
import { corsOriginsSchema } from './cors-origins';

export const envSchema = z.object({
  CORS_ORIGINS: corsOriginsSchema.optional(),
  DATABASE_URL: z.url(),
  PORT: z.coerce.number().optional().default(3000),
  JWT_PRIVATE_KEY: z.string(),
  JWT_PRIVATE_KEY_PASSPHRASE: z.string().optional(),
  JWT_PUBLIC_KEY: z.string(),
});

export type Env = z.infer<typeof envSchema>;
