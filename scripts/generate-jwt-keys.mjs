import { generateKeyPairSync } from 'node:crypto';
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { pathToFileURL } from 'node:url';

export function generateJwtKeys(passphrase) {
  if (!passphrase) throw new Error('A senha não pode estar vazia.');

  const { privateKey, publicKey } = generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: {
      type: 'pkcs8', format: 'pem', cipher: 'aes-256-cbc', passphrase,
    },
  });

  return {
    JWT_PRIVATE_KEY: Buffer.from(privateKey).toString('base64'),
    JWT_PUBLIC_KEY: Buffer.from(publicKey).toString('base64'),
    JWT_PRIVATE_KEY_PASSPHRASE: Buffer.from(passphrase, 'utf8').toString('base64'),
  };
}

async function promptPassword(label) {
  const output = new Writable({ write(_chunk, _encoding, callback) { callback(); } });
  const rl = createInterface({ input: process.stdin, output, terminal: true });
  process.stdout.write(label);
  try {
    return await new Promise((resolve) => rl.question('', resolve));
  } finally {
    rl.close();
    process.stdout.write('\n');
  }
}

async function main() {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new Error('Execute o gerador em um terminal interativo.');
  }
  const password = await promptPassword('Senha para proteger a chave privada: ');
  if (!password) throw new Error('A senha não pode estar vazia.');
  const confirmation = await promptPassword('Confirme a senha: ');
  if (password !== confirmation) throw new Error('As senhas não coincidem.');

  console.log('\nCopie estas variáveis para o .env do backend:\n');
  for (const [name, value] of Object.entries(generateJwtKeys(password))) {
    console.log(`${name}="${value}"`);
  }
  console.log('\nMantenha a chave privada e a senha em segredo.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(`Erro: ${error.message}`);
    process.exitCode = 1;
  });
}
