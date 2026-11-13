import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPrivateKey, createSign, createVerify } from 'node:crypto';
import { generateJwtKeys } from './generate-jwt-keys.mjs';

test('gera chaves RSA compatíveis com RS256 e protege a chave privada', () => {
  const values = generateJwtKeys('senha de teste');
  const pem = Buffer.from(values.JWT_PRIVATE_KEY, 'base64');
  const publicKey = Buffer.from(values.JWT_PUBLIC_KEY, 'base64');
  const passphrase = Buffer.from(values.JWT_PRIVATE_KEY_PASSPHRASE, 'base64').toString('utf8');
  assert.throws(() => createPrivateKey({ key: pem, passphrase: 'incorreta' }));
  const key = createPrivateKey({ key: pem, passphrase });
  const signature = createSign('RSA-SHA256').update('header.payload').sign(key);
  assert.equal(createVerify('RSA-SHA256').update('header.payload').verify(publicKey, signature), true);
});

test('rejeita senha vazia', () => {
  assert.throws(() => generateJwtKeys(''));
});
