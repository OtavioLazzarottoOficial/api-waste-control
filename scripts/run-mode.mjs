import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const mode = process.argv[2];
if (!['dev', 'prod'].includes(mode)) {
  console.error('Uso: node scripts/run-mode.mjs <dev|prod>');
  process.exit(1);
}

const npm = process.env.npm_execpath;
if (!npm) {
  console.error('Execute este comando pelo npm: npm run dev ou npm run prod.');
  process.exit(1);
}

const executable = mode === 'dev' ? 'turbo' : 'vite';
const binPath = fileURLToPath(new URL(`../node_modules/.bin/${executable}${process.platform === 'win32' ? '.cmd' : ''}`, import.meta.url));
const frontendBinPath = fileURLToPath(new URL(`../frontend/node_modules/.bin/${executable}${process.platform === 'win32' ? '.cmd' : ''}`, import.meta.url));
if (!existsSync(binPath) && !(mode === 'prod' && existsSync(frontendBinPath))) {
  console.error('Dependências não instaladas. Execute npm install na raiz do projeto e tente novamente.');
  process.exit(1);
}

const env = {
  ...process.env,
  VITE_API_URL: mode === 'dev'
    ? 'http://localhost:3000'
    : 'https://api-waste-control-production.up.railway.app',
};

function run(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [npm, ...args], { env, stdio: 'inherit' });
    child.once('error', reject);
    child.once('exit', (code, signal) => resolve(signal ? 1 : (code ?? 1)));
  });
}

try {
  if (mode === 'dev') {
    console.log('Desenvolvimento: frontend e API local (http://localhost:3000).');
    process.exitCode = await run(['run', 'dev:apps']);
  } else {
    console.log('Produção: frontend local conectado à API do Railway.');
    const build = await run(['run', 'build', '--workspace', 'frontend']);
    process.exitCode = build || await run(['run', 'preview', '--workspace', 'frontend']);
  }
} catch (error) {
  console.error('Não foi possível iniciar o projeto:', error.message);
  process.exitCode = 1;
}
