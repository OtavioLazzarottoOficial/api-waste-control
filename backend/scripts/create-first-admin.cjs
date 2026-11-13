const path = require('node:path');
const readline = require('node:readline');
const { Writable } = require('node:stream');
const { PrismaClient } = require('@prisma/client');
const { hash } = require('bcryptjs');
const { z } = require('zod');

async function createFirstAdmin(prisma, { name, email, password }) {
  const parsed = z.object({
    name: z.string().trim().min(1),
    email: z.email(),
    password: z.string().min(8).refine((value) => Buffer.byteLength(value, 'utf8') <= 72),
  }).parse({ name, email, password });
  const passwordHash = await hash(parsed.password, 8);

  return prisma.$transaction(async (tx) => {
    // Serializa execuções simultâneas deste comando no mesmo banco PostgreSQL.
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(170423041)`;
    if (await tx.user.findFirst({ where: { roles: 'ADMIN' }, select: { id: true } })) {
      throw new Error('Já existe um administrador neste banco. Nenhum usuário foi alterado.');
    }
    if (await tx.user.findUnique({ where: { email: parsed.email }, select: { id: true } })) {
      throw new Error('Já existe um usuário com este e-mail. Nenhum usuário foi alterado.');
    }
    return tx.user.create({
      data: { name: parsed.name, email: parsed.email, password: passwordHash, roles: 'ADMIN', active: true },
      select: { id: true, name: true, email: true },
    });
  });
}

function question(label, secret = false) {
  const output = secret
    ? new Writable({ write(_chunk, _encoding, callback) { callback(); } })
    : process.stdout;
  const rl = readline.createInterface({ input: process.stdin, output, terminal: true });
  if (secret) process.stdout.write(label);
  return new Promise((resolve) => rl.question(secret ? '' : label, (answer) => {
    rl.close();
    if (secret) process.stdout.write('\n');
    resolve(answer);
  }));
}

async function main() {
  if (!process.stdin.isTTY || !process.stdout.isTTY) throw new Error('Execute este comando em um terminal interativo.');
  require('dotenv').config({ path: path.join(__dirname, '../.env'), quiet: true });
  if (!process.env.DATABASE_URL) throw new Error('Defina DATABASE_URL no ambiente ou em backend/.env.');
  const db = new URL(process.env.DATABASE_URL);
  if (!['postgres:', 'postgresql:'].includes(db.protocol)) throw new Error('DATABASE_URL deve apontar para PostgreSQL.');
  console.log(`Banco de destino: ${db.hostname}:${db.port || '5432'}${db.pathname}`);
  const name = await question('Nome do administrador: ');
  const email = (await question('E-mail: ')).trim();
  const password = await question('Senha (mínimo 8 caracteres, máximo 72 bytes): ', true);
  const confirmation = await question('Confirme a senha: ', true);
  if (password !== confirmation) throw new Error('As senhas não coincidem.');
  if ((await question('Criar o primeiro administrador neste banco? Digite SIM: ')) !== 'SIM') {
    console.log('Operação cancelada.');
    return;
  }
  const prisma = new PrismaClient();
  try {
    const user = await createFirstAdmin(prisma, { name, email, password });
    console.log(`Administrador criado: ${user.name} (${user.email}).`);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main().catch((error) => {
    if (error instanceof z.ZodError) console.error('Dados inválidos: confira nome, e-mail e senha (8 caracteres a 72 bytes).');
    else console.error(`Erro: ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = { createFirstAdmin };
