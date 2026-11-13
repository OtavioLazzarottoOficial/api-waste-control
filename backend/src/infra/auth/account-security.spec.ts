import { createAccountBodySchema } from '../http/controllers/create-account.controller';
import { JwtStrategy } from './jwt.strategy';
import { EnvService } from '../env/env.service';
import { InMemoryUsersRepository } from '../../../test/repositories/in-memomry-users-repository';
import { makeUser } from '../../../test/factories/make-user';
import { Roles } from '@/domain/enterprise/entities/user';
import { JwtService } from '@nestjs/jwt';
import { generateKeyPairSync } from 'node:crypto';

it('rejects an administrative role in public registration', () => {
  const body = { name: 'Ana', email: 'ana@example.com', password: '123456', roles: 'ADMIN' };
  expect(createAccountBodySchema.safeParse(body).success).toBe(false);
  expect(createAccountBodySchema.safeParse({ ...body, roles: 'EMPLOYEE' }).success).toBe(true);
  expect(createAccountBodySchema.safeParse({ ...body, roles: 'EMPLOYEE', password: 'a'.repeat(73) }).success).toBe(false);
});

it('rejects expired signed tokens', async () => {
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const jwt = new JwtService({ privateKey, publicKey, signOptions: { algorithm: 'RS256' } });
  const token = jwt.sign({ sub: 'user' }, { expiresIn: -1 });
  await expect(jwt.verifyAsync(token, { algorithms: ['RS256'] })).rejects.toThrow();
});

it('uses current account state and role for tokens', async () => {
  const users = new InMemoryUsersRepository();
  const user = makeUser({ roles: Roles.EMPLOYEE, active: true });
  users.items.push(user);
  const env = { get: () => Buffer.from('public key').toString('base64') } as unknown as EnvService;
  const strategy = new JwtStrategy(env, users);
  const payload = { sub: user.id.toString(), exp: Math.floor(Date.now() / 1000) + 60, role: 'ADMIN' };
  expect((await strategy.validate(payload)).role).toBe(Roles.EMPLOYEE);
  user.disable();
  await expect(strategy.validate(payload)).rejects.toThrow();
  await expect(strategy.validate({ ...payload, exp: undefined } as never)).rejects.toThrow();
});
