const { test } = require('node:test');
const assert = require('node:assert/strict');
const { compare } = require('bcryptjs');
const { upsertUser } = require('./create-user.cjs');

const input = {
  name: 'Gerente',
  email: 'gerente@example.com',
  password: 'senha-segura',
  role: 'ADMIN',
};

function fakeDb({ existing = false } = {}) {
  const calls = {};
  const tx = {
    $executeRaw: async () => {},
    user: {
      findUnique: async () => (existing ? { id: 'u1' } : null),
      create: async ({ data }) => {
        calls.create = data;
        return {
          id: 'new',
          name: data.name,
          email: data.email,
          roles: data.roles,
        };
      },
      update: async ({ where, data }) => {
        calls.update = { where, data };
        return {
          id: where.id,
          name: data.name,
          email: input.email,
          roles: data.roles,
        };
      },
    },
  };
  return { db: { $transaction: (fn) => fn(tx) }, calls };
}

test('cria usuário ativo em banco sem administrador, com senha bcrypt', async () => {
  const fake = fakeDb();
  const result = await upsertUser(fake.db, input);
  assert.equal(result.action, 'created');
  assert.equal(fake.calls.create.active, true);
  assert.equal(fake.calls.create.roles, 'ADMIN');
  assert.notEqual(fake.calls.create.password, input.password);
  assert.equal(await compare(input.password, fake.calls.create.password), true);
});

test('cria funcionário quando o perfil é EMPLOYEE', async () => {
  const fake = fakeDb();
  await upsertUser(fake.db, { ...input, role: 'EMPLOYEE' });
  assert.equal(fake.calls.create.roles, 'EMPLOYEE');
});

test('redefine senha, reativa e aplica o perfil quando o e-mail já existe', async () => {
  const fake = fakeDb({ existing: true });
  const result = await upsertUser(fake.db, {
    ...input,
    password: 'outra-senha-1',
  });
  assert.equal(result.action, 'updated');
  assert.equal(fake.calls.create, undefined);
  assert.equal(fake.calls.update.where.id, 'u1');
  assert.equal(fake.calls.update.data.active, true);
  assert.equal(
    await compare('outra-senha-1', fake.calls.update.data.password),
    true,
  );
});

test('rejeita dados inválidos sem gravar nada', async () => {
  for (const bad of [
    { password: '1234567' },
    { email: 'invalido' },
    { role: 'ROOT' },
    { name: '  ' },
  ]) {
    const fake = fakeDb();
    await assert.rejects(upsertUser(fake.db, { ...input, ...bad }));
    assert.equal(fake.calls.create, undefined);
  }
});
