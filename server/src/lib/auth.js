import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { unauthorized } from './errors.js';

const SCRYPT_KEYLEN = 64;

const base64url = (input) =>
  Buffer.from(input).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

const fromBase64url = (input) =>
  Buffer.from(input.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');

/**
 * Hashes a password with scrypt. Format: `scrypt$<salt>$<derivedKey>`.
 * @param {string} password
 */
export const hashPassword = (password) => {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, SCRYPT_KEYLEN).toString('hex');
  return `scrypt$${salt}$${derived}`;
};

/**
 * @param {string} password
 * @param {string} stored Value produced by {@link hashPassword}.
 */
export const verifyPassword = (password, stored) => {
  const [scheme, salt, derived] = String(stored ?? '').split('$');
  if (scheme !== 'scrypt' || !salt || !derived) return false;
  const candidate = scryptSync(password, salt, SCRYPT_KEYLEN);
  const expected = Buffer.from(derived, 'hex');
  if (candidate.length !== expected.length) return false;
  return timingSafeEqual(candidate, expected);
};

const sign = (data, secret) =>
  createHmac('sha256', secret).update(data).digest('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

/**
 * Creates a compact HS256 JWT.
 * @param {Record<string, unknown>} payload
 * @param {string} secret
 * @param {number} ttlSeconds
 */
export const signToken = (payload, secret, ttlSeconds) => {
  const issuedAt = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = base64url(
    JSON.stringify({ ...payload, iat: issuedAt, exp: issuedAt + ttlSeconds }),
  );
  const data = `${header}.${body}`;
  return `${data}.${sign(data, secret)}`;
};

/**
 * Verifies signature and expiry, returning the decoded payload.
 * @param {string} token
 * @param {string} secret
 */
export const verifyToken = (token, secret) => {
  const [header, body, signature] = String(token ?? '').split('.');
  if (!header || !body || !signature) throw unauthorized('Malformed access token');

  const expected = sign(`${header}.${body}`, secret);
  const given = Buffer.from(signature);
  const want = Buffer.from(expected);
  if (given.length !== want.length || !timingSafeEqual(given, want)) {
    throw unauthorized('Invalid access token');
  }

  let payload;
  try {
    payload = JSON.parse(fromBase64url(body));
  } catch {
    throw unauthorized('Malformed access token');
  }

  if (typeof payload.exp === 'number' && payload.exp < Math.floor(Date.now() / 1000)) {
    throw unauthorized('Your session has expired, please sign in again');
  }

  return payload;
};
