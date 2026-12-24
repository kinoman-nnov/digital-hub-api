import crypto from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(crypto.scrypt);

const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1, keylen: 64 };

export async function hashPassword(password) {
  if (typeof password !== 'string' || password.length === 0) {
    throw new TypeError('Пароль не может быть пустой строкой.');
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const { N, r, p, keylen } = SCRYPT_PARAMS;

  const derivedKey = await scryptAsync(password, salt, keylen, { N, r, p });

  // Упаковываем всё в одну строку: алгоритм$параметры$соль$хеш
  return `scrypt$${N}$${r}$${p}$${salt}$${derivedKey.toString('hex')}`;
}

export async function verifyPassword(password, storedHash) {
  try {
    if (typeof password !== 'string' || typeof storedHash !== 'string') {
      return false;
    }

    const parts = storedHash.split('$');
    if (parts.length !== 6) return false;

    const [alg, nStr, rStr, pStr, salt, keyHex] = parts;
    if (alg !== 'scrypt' || !salt || !keyHex) return false;

    const N = Number(nStr);
    const r = Number(rStr);
    const p = Number(pStr);

    if (!Number.isInteger(N) || !Number.isInteger(r) || !Number.isInteger(p)) {
      return false;
    }

    const keyBuffer = Buffer.from(keyHex, 'hex');
    if (keyBuffer.length === 0) return false;

    const derivedKey = await scryptAsync(password, salt, keyBuffer.length, { N, r, p });

    if (keyBuffer.length !== derivedKey.length) return false;

    // Используем timingSafeEqual для защиты от атак по времени
    return crypto.timingSafeEqual(keyBuffer, derivedKey);
  } catch (err) {
    throw err;
  }
}