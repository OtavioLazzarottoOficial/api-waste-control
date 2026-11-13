import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import request from 'supertest';
import { setupE2E } from '../../../../test/setup-e2e';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { makeUser } from '../../../../test/factories/make-user';
import { PrismaUserMapper } from '@/infra/database/prisma/mappers/prisma-user-mapper';
import { Roles } from '@/domain/enterprise/entities/user';

describe('Security and integrity (E2E)', () => {
  let app: INestApplication;
  let db: PrismaService;
  let jwt: JwtService;
  let teardown: () => Promise<void>;
  let adminToken: string;
  let employeeToken: string;
  let employeeId: string;

  beforeAll(async () => {
    ({ app, db, jwt, teardown } = await setupE2E());
    const admin = await db.user.create({ data: PrismaUserMapper.toPrisma(makeUser({ roles: Roles.ADMIN })) });
    const employee = await db.user.create({ data: PrismaUserMapper.toPrisma(makeUser()) });
    employeeId = employee.id;
    adminToken = jwt.sign({ sub: admin.id });
    employeeToken = jwt.sign({ sub: employee.id });
  }, 30000);

  afterAll(async () => { if (teardown) await teardown(); });

  it('requires authentication and checks the current role', async () => {
    expect((await request(app.getHttpServer()).get('/categories')).status).toBe(401);
    expect((await request(app.getHttpServer()).get('/wastes/report').set('Authorization', `Bearer ${employeeToken}`).query({ startDate: '2026-01-01', endDate: '2026-01-02' })).status).toBe(403);
    const forgedRole = jwt.sign({ sub: employeeId, role: Roles.ADMIN });
    expect((await request(app.getHttpServer()).get('/wastes/report').set('Authorization', `Bearer ${forgedRole}`).query({ startDate: '2026-01-01', endDate: '2026-01-02' })).status).toBe(403);
    const expired = jwt.sign({ sub: employeeId }, { expiresIn: -1 });
    expect((await request(app.getHttpServer()).get('/categories').set('Authorization', `Bearer ${expired}`)).status).toBe(401);
    expect((await request(app.getHttpServer()).post('/accounts').send({ name: 'Admin', email: 'admin-test@example.com', password: '123456', roles: 'ADMIN' })).status).toBe(400);
  });

  it('requires an administrator to activate a newly registered account', async () => {
    const email = 'pending@example.com';
    expect((await request(app.getHttpServer()).post('/accounts').send({ name: 'Pendente', email, password: '123456' })).status).toBe(201);
    const account = await db.user.findUniqueOrThrow({ where: { email } });
    expect((await request(app.getHttpServer()).get('/accounts/pending').set('Authorization', `Bearer ${employeeToken}`)).status).toBe(403);
    const pending = await request(app.getHttpServer()).get('/accounts/pending').set('Authorization', `Bearer ${adminToken}`);
    expect(pending.body.users).toEqual(expect.arrayContaining([expect.objectContaining({ id: account.id, email })]));
    expect(pending.body.users[0]).not.toHaveProperty('password');
    const me = await request(app.getHttpServer()).get('/sessions/me').set('Authorization', `Bearer ${employeeToken}`);
    expect(me.body).toMatchObject({ id: employeeId, roles: 'EMPLOYEE' });
    const login = () => request(app.getHttpServer()).post('/sessions').send({ email, password: '123456' });
    expect((await login()).status).toBe(401);
    expect((await request(app.getHttpServer()).patch(`/accounts/${account.id}/activate`).set('Authorization', `Bearer ${employeeToken}`)).status).toBe(403);
    expect((await request(app.getHttpServer()).patch(`/accounts/${account.id}/activate`).set('Authorization', `Bearer ${adminToken}`)).status).toBe(204);
    expect((await login()).status).toBe(201);
  });

  it('records waste atomically and prevents concurrent overspending', async () => {
    const user = await db.user.findFirstOrThrow({ where: { roles: 'ADMIN' } });
    const category = await db.category.create({ data: { name: 'Concorrência' } });
    const food = await db.food.create({ data: { name: 'Alimento concorrente', categoryId: category.id } });
    const meal = await db.meal.create({ data: { userId: user.id, date: new Date(), turn: 'AFTERNOON' } });
    const item = await db.mealItem.create({ data: { mealId: meal.id, foodId: food.id, quantityServed: 5, quantityConsumed: 5 } });
    const record = (quantity: number) => request(app.getHttpServer()).post('/wastes/record').set('Authorization', `Bearer ${adminToken}`).send({ mealItemId: item.id, quantity, reason: 'LEFTOVER' });
    expect((await record(0)).status).toBe(400);
    const results = await Promise.all([record(4), record(4)]);
    expect(results.map((response) => response.status).sort()).toEqual([201, 409]);
    expect((await db.mealItem.findUniqueOrThrow({ where: { id: item.id } })).quantityConsumed.toNumber()).toBe(1);
    expect(await db.waste.count({ where: { mealItemId: item.id } })).toBe(1);
  });

  it('enforces uniqueness even when writes are concurrent', async () => {
    const create = () => request(app.getHttpServer()).post('/categories').set('Authorization', `Bearer ${adminToken}`).send({ name: 'Teste único concorrente' });
    const responses = await Promise.all([create(), create()]);
    expect(responses.map((response) => response.status).sort()).toEqual([201, 409]);
    expect(await db.category.count({ where: { name: 'Teste único concorrente' } })).toBe(1);
  });

  it('rejects invalid identifiers, pages and foreign keys', async () => {
    expect((await request(app.getHttpServer()).get('/categories/invalid').set('Authorization', `Bearer ${adminToken}`)).status).toBe(400);
    expect((await request(app.getHttpServer()).get('/categories?page=1.5').set('Authorization', `Bearer ${adminToken}`)).status).toBe(400);
    expect((await request(app.getHttpServer()).post('/foods').set('Authorization', `Bearer ${adminToken}`).send({ name: 'Sem categoria', categoryId: '00000000-0000-4000-8000-000000000001' })).status).toBe(409);
  });

  it('paginates records deterministically when creation times match', async () => {
    const createdAt = new Date('2030-01-01T00:00:00.000Z');
    await db.category.createMany({ data: Array.from({ length: 21 }, (_, i) => ({ name: `Página ${i}`, createdAt })) });
    const first = await request(app.getHttpServer()).get('/categories?page=1').set('Authorization', `Bearer ${adminToken}`);
    const second = await request(app.getHttpServer()).get('/categories?page=2').set('Authorization', `Bearer ${adminToken}`);
    const firstIds = first.body.categories.map((category: { id: string }) => category.id);
    const secondIds = second.body.categories.map((category: { id: string }) => category.id);
    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(firstIds).toHaveLength(20);
    expect(firstIds.filter((id: string) => secondIds.includes(id))).toHaveLength(0);
    expect([...firstIds].sort().reverse()).toEqual(firstIds);
  });

  it('preserves related records when deleting a meal', async () => {
    const user = await db.user.findFirstOrThrow({ where: { roles: 'ADMIN' } });
    const category = await db.category.create({ data: { name: 'Histórico' } });
    const food = await db.food.create({ data: { name: 'Alimento histórico', categoryId: category.id } });
    const meal = await db.meal.create({ data: { userId: user.id, date: new Date(), turn: 'AFTERNOON' } });
    const item = await db.mealItem.create({ data: { mealId: meal.id, foodId: food.id, quantityServed: 10, quantityConsumed: 5 } });
    const waste = await db.waste.create({ data: { mealItemId: item.id, quantity: 5, reason: 'LEFTOVER' } });
    expect((await request(app.getHttpServer()).put(`/mealItems/${item.id}`).set('Authorization', `Bearer ${adminToken}`).send({ quantityServed: 4 })).status).toBe(400);
    expect((await request(app.getHttpServer()).put(`/wastes/${waste.id}`).set('Authorization', `Bearer ${adminToken}`).send({ quantity: -1 })).status).toBe(400);
    expect((await request(app.getHttpServer()).delete(`/meals/${meal.id}`).set('Authorization', `Bearer ${adminToken}`)).status).toBe(409);
    expect((await request(app.getHttpServer()).delete(`/mealItems/${item.id}`).set('Authorization', `Bearer ${adminToken}`)).status).toBe(409);
    expect(await db.waste.findUnique({ where: { id: waste.id } })).not.toBeNull();
  });
});
