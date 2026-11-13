const { test } = require('node:test');
const assert = require('node:assert/strict');
const { compare } = require('bcryptjs');
const { createFirstAdmin } = require('./create-first-admin.cjs');

const input = { name: 'Admin', email: 'admin@example.com', password: 'senha-segura' };
function fakeDb({ admin = false, emailExists = false } = {}) {
  let created;
  const tx = {
    $executeRaw: async () => {},
    user: {
      findFirst: async () => admin ? { id: 'existing' } : null,
      findUnique: async () => emailExists ? { id: 'existing' } : null,
      create: async ({ data }) => { created = data; return { id: '1', name: data.name, email: data.email }; },
    },
  };
  return { db: { $transaction: (fn) => fn(tx) }, created: () => created };
}

test('cria administrador ativo com senha bcrypt verificável', async () => {
  const fake = fakeDb();
  await createFirstAdmin(fake.db, input);
  assert.equal(fake.created().roles, 'ADMIN');
  assert.equal(fake.created().active, true);
  assert.equal(await compare(input.password, fake.created().password), true);
});

test('não altera o banco se já existe administrador ou e-mail', async () => {
  for (const state of [{ admin: true }, { emailExists: true }]) {
    const fake = fakeDb(state);
    await assert.rejects(createFirstAdmin(fake.db, input));
    assert.equal(fake.created(), undefined);
  }
});

test('rejeita dados inválidos antes de acessar o banco', async () => {
  const fake = fakeDb();
  await assert.rejects(createFirstAdmin(fake.db, { ...input, password: '123' }));
  assert.equal(fake.created(), undefined);
});
