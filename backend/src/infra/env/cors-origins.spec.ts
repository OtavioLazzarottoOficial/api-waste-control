import { describe, expect, it } from 'vitest';
import { corsOriginsSchema } from './cors-origins';

describe('CORS origins', () => {
  it('accepts a comma-separated list of origins', () => {
    expect(corsOriginsSchema.parse('http://localhost:5173, https://example.com'))
      .toEqual(['http://localhost:5173', 'https://example.com']);
  });

  it.each(['', '*', 'https://example.com/path', 'https://example.com,'])('rejects %s', (value) => {
    expect(corsOriginsSchema.safeParse(value).success).toBe(false);
  });
});
