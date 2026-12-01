import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import request from 'supertest';
import { setupE2E } from '../../../../test/setup-e2e';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { makeUser } from '../../../../test/factories/make-user';
import { PrismaUserMapper } from '@/infra/database/prisma/mappers/prisma-user-mapper';

describe('Weekly menus (E2E)', () => {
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

  it('creates a week, associates meals to days and deletes without removing meals', async () => {
    const user = await db.user.create({
      data: PrismaUserMapper.toPrisma(makeUser()),
    });
    const auth = { Authorization: `Bearer ${jwt.sign({ sub: user.id })}` };
    const server = app.getHttpServer();
    const meal = await db.meal.create({
      data: {
        date: new Date('2026-12-08T00:00:00.000Z'),
        turn: 'AFTERNOON',
        userId: user.id,
      },
    });

    expect(
      (
        await request(server)
          .post('/weekly-menus')
          .set(auth)
          .send({ weekStart: '2026-12-09' })
      ).status,
    ).toBe(400);
    const created = await request(server)
      .post('/weekly-menus')
      .set(auth)
      .send({ weekStart: '2026-12-07', title: 'Semana 1' });
    expect(created.status).toBe(201);
    const id = created.body.weeklyMenu.id;
    expect(
      (
        await request(server)
          .post('/weekly-menus')
          .set(auth)
          .send({ weekStart: '2026-12-07' })
      ).status,
    ).toBe(409);

    expect(
      (
        await request(server)
          .post(`/weekly-menus/${id}/entries`)
          .set(auth)
          .send({ mealId: meal.id, weekday: 2 })
      ).status,
    ).toBe(400);
    const entry = await request(server)
      .post(`/weekly-menus/${id}/entries`)
      .set(auth)
      .send({ mealId: meal.id, weekday: 1 });
    expect(entry.status).toBe(201);
    expect(
      (
        await request(server)
          .post(`/weekly-menus/${id}/entries`)
          .set(auth)
          .send({ mealId: meal.id, weekday: 1 })
      ).status,
    ).toBe(409);

    const shown = await request(server).get(`/weekly-menus/${id}`).set(auth);
    expect(shown.status).toBe(200);
    expect(shown.body.weeklyMenu.days).toHaveLength(7);
    expect(shown.body.weeklyMenu.days[1]).toMatchObject({
      date: '2026-12-08',
      name: 'Terça-feira',
    });
    expect(shown.body.weeklyMenu.days[1].entries[0].meal.id).toBe(meal.id);

    expect(
      (
        await request(server)
          .put(`/weekly-menus/${id}`)
          .set(auth)
          .send({ title: 'Renomeado' })
      ).status,
    ).toBe(204);
    expect(
      (await request(server).get('/weekly-menus').set(auth)).body
        .weeklyMenus[0],
    ).toMatchObject({
      title: 'Renomeado',
      weekStart: '2026-12-07',
      weekEnd: '2026-12-13',
    });

    expect(
      (
        await request(server)
          .delete(`/weekly-menus/${id}/entries/${entry.body.entry.id}`)
          .set(auth)
      ).status,
    ).toBe(204);
    expect(
      (await request(server).delete(`/weekly-menus/${id}`).set(auth)).status,
    ).toBe(204);
    expect(
      (await request(server).get(`/weekly-menus/${id}`).set(auth)).status,
    ).toBe(404);
    expect(await db.meal.findUnique({ where: { id: meal.id } })).toBeTruthy();
    expect((await request(server).get('/weekly-menus')).status).toBe(401);
  });
});
