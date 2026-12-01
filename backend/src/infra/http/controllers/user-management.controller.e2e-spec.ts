import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import request from 'supertest';
import { setupE2E } from '../../../../test/setup-e2e';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { makeUser } from '../../../../test/factories/make-user';
import { PrismaUserMapper } from '@/infra/database/prisma/mappers/prisma-user-mapper';
import { Roles } from '@/domain/enterprise/entities/user';

describe('User management (E2E)', () => {
  let app: INestApplication;
  let db: PrismaService;
  let jwt: JwtService;
  let teardown: () => Promise<void>;

  beforeAll(async () => {
    ({ app, db, jwt, teardown } = await setupE2E());
  }, 30000);

  afterAll(async () => {
    if (teardown) await teardown();
  });

  it('lets an admin list, create, promote and deactivate users', async () => {
    const admin = await db.user.create({
      data: PrismaUserMapper.toPrisma(makeUser({ roles: Roles.ADMIN })),
    });
    const employee = await db.user.create({
      data: PrismaUserMapper.toPrisma(makeUser()),
    });
    const adminToken = jwt.sign({ sub: admin.id });
    const employeeToken = jwt.sign({ sub: employee.id });
    const server = app.getHttpServer();

    expect(
      (
        await request(server)
          .get('/accounts')
          .set('Authorization', `Bearer ${employeeToken}`)
      ).status,
    ).toBe(403);
    const list = await request(server)
      .get('/accounts')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(list.status).toBe(200);
    expect(list.body.users).toHaveLength(2);
    expect(list.body.users[0]).not.toHaveProperty('password');

    const created = await request(server)
      .post('/accounts/admin')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Gerente',
        email: 'gerente@example.com',
        password: 'senha-forte-1',
        roles: 'ADMIN',
      });
    expect(created.status).toBe(201);
    expect(created.body.user).toMatchObject({ roles: 'ADMIN', active: true });
    const login = await request(server)
      .post('/sessions')
      .send({ email: 'gerente@example.com', password: 'senha-forte-1' });
    expect(login.status).toBe(201);
    expect(
      (
        await request(server)
          .post('/accounts/admin')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({
            name: 'Outro',
            email: 'gerente@example.com',
            password: 'senha-forte-1',
            roles: 'EMPLOYEE',
          })
      ).status,
    ).toBe(409);

    expect(
      (
        await request(server)
          .patch(`/accounts/${admin.id}/deactivate`)
          .set('Authorization', `Bearer ${adminToken}`)
      ).status,
    ).toBe(409);
    expect(
      (
        await request(server)
          .patch(`/accounts/${admin.id}/role`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ roles: 'EMPLOYEE' })
      ).status,
    ).toBe(409);

    expect(
      (
        await request(server)
          .patch(`/accounts/${employee.id}/role`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ roles: 'ADMIN' })
      ).status,
    ).toBe(204);
    expect(
      (
        await request(server)
          .get('/accounts')
          .set('Authorization', `Bearer ${employeeToken}`)
      ).status,
    ).toBe(200);

    expect(
      (
        await request(server)
          .patch(`/accounts/${employee.id}/deactivate`)
          .set('Authorization', `Bearer ${adminToken}`)
      ).status,
    ).toBe(204);
    expect(
      (
        await request(server)
          .get('/categories')
          .set('Authorization', `Bearer ${employeeToken}`)
      ).status,
    ).toBe(401);
    expect(
      (
        await request(server)
          .patch(`/accounts/${employee.id}/activate`)
          .set('Authorization', `Bearer ${adminToken}`)
      ).status,
    ).toBe(204);
    expect(
      (
        await request(server)
          .get('/categories')
          .set('Authorization', `Bearer ${employeeToken}`)
      ).status,
    ).toBe(200);
  });
});
