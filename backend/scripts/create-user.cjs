/**
 * Cria um usuário ativo (ADMIN ou EMPLOYEE) direto no banco de DATABASE_URL,
 * sem exigir administrador existente. Se o e-mail já existir, redefine a senha,
 * reativa a conta e aplica o perfil informado (após confirmação).
 *
 * Uso interativo:      npm run user:create
 * Uso não interativo:  USER_NAME=... USER_EMAIL=... USER_PASSWORD=... USER_ROLE=ADMIN CONFIRM=SIM npm run user:create
 */
const path = require('node:path');
const readline = require('node:readline');
const { Writable } = require('node:stream');
const { hash } = require('bcryptjs');
const { z } = require('zod');

const HASH_COST = 8;
const inputSchema = z.object({
  name: z.string().trim().min(1),
  email: z.email().transform((value) => value.trim()),
  password: z
    .string()
    .min(8)
    .refine((value) => Buffer.byteLength(value, 'utf8') <= 72),
  role: z.enum(['ADMIN', 'EMPLOYEE']),
});

/** Cria ou atualiza o usuário. Retorna `{ user, action: 'created' | 'updated' }`. */
async function upsertUser(prisma, input) {
  const parsed = inputSchema.parse(input);
  const passwordHash = await hash(parsed.password, HASH_COST);

  return prisma.$transaction(async (tx) => {
    // Serializa execuções simultâneas deste comando no mesmo banco.
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(170423042)`;
    const existing = await tx.user.findUnique({
      where: { email: parsed.email },
      select: { id: true },
    });
    const select = { id: true, name: true, email: true, roles: true };
    if (existing) {
      const user = await tx.user.update({
        where: { id: existing.id },
        data: {
          name: parsed.name,
          password: passwordHash,
          roles: parsed.role,
          active: true,
        },
        select,
      });
      return { user, action: 'updated' };
    }
    const user = await tx.user.create({
      data: {
        name: parsed.name,
        email: parsed.email,
        password: passwordHash,
        roles: parsed.role,
        active: true,
      },
      select,
    });
    return { user, action: 'created' };
  });
}

function question(label, secret = false) {
  const output = secret
    ? new Writable({
        write(_c, _e, cb) {
          cb();
        },
      })
    : process.stdout;
  const rl = readline.createInterface({
    input: process.stdin,
    output,
    terminal: true,
  });
  if (secret) process.stdout.write(label);
  return new Promise((resolve) =>
    rl.question(secret ? '' : label, (answer) => {
      rl.close();
      if (secret) process.stdout.write('\n');
      resolve(answer);
    }),
  );
}

async function readInput(env) {
  if (env.USER_EMAIL || env.USER_PASSWORD) {
    if (env.CONFIRM !== 'SIM')
      throw new Error(
        'No modo não interativo, defina CONFIRM=SIM para confirmar a gravação.',
      );
    return {
      name: env.USER_NAME ?? '',
      email: env.USER_EMAIL ?? '',
      password: env.USER_PASSWORD ?? '',
      role: (env.USER_ROLE ?? 'ADMIN').toUpperCase(),
      confirmed: true,
    };
  }
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new Error(
      'Sem terminal interativo: informe USER_NAME, USER_EMAIL, USER_PASSWORD, USER_ROLE e CONFIRM=SIM.',
    );
  }
  const name = await question('Nome: ');
  const email = (await question('E-mail: ')).trim();
  const roleAnswer = (
    await question('Perfil [ADMIN/EMPLOYEE] (padrão ADMIN): ')
  )
    .trim()
    .toUpperCase();
  const password = await question(
    'Senha (mínimo 8 caracteres, máximo 72 bytes): ',
    true,
  );
  const confirmation = await question('Confirme a senha: ', true);
  if (password !== confirmation) throw new Error('As senhas não coincidem.');
  const confirmed =
    (await question(
      'Gravar este usuário no banco acima (cria ou redefine a senha se o e-mail existir)? Digite SIM: ',
    )) === 'SIM';
  return { name, email, password, role: roleAnswer || 'ADMIN', confirmed };
}

async function main() {
  require('dotenv').config({
    path: path.join(__dirname, '../.env'),
    quiet: true,
  });
  if (!process.env.DATABASE_URL)
    throw new Error('Defina DATABASE_URL no ambiente ou em backend/.env.');
  const db = new URL(process.env.DATABASE_URL);
  if (!['postgres:', 'postgresql:'].includes(db.protocol))
    throw new Error('DATABASE_URL deve apontar para PostgreSQL.');
  console.log(
    `Banco de destino: ${db.hostname}:${db.port || '5432'}${db.pathname}`,
  );

  const { confirmed, ...input } = await readInput(process.env);
  if (!confirmed) {
    console.log('Operação cancelada.');
    return;
  }
  const { PrismaClient } = require('@prisma/client');
  const prisma = new PrismaClient();
  try {
    const { user, action } = await upsertUser(prisma, input);
    const verb =
      action === 'created'
        ? 'criado'
        : 'atualizado (senha redefinida e conta ativada)';
    console.log(
      `Usuário ${verb}: ${user.name} <${user.email}> — perfil ${user.roles}.`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main().catch((error) => {
    if (error instanceof z.ZodError)
      console.error(
        'Dados inválidos: confira nome, e-mail, perfil (ADMIN/EMPLOYEE) e senha (8 caracteres a 72 bytes).',
      );
    else console.error(`Erro: ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = { upsertUser };
