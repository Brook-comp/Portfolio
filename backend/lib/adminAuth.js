/**
 * Username & Password authentication + HMAC-SHA256 signed session tokens.
 *
 * Environment variables:
 *   ADMIN_USERNAME       — defaults to "biruk" when unset
 *   ADMIN_PASSWORD       — defaults to "brook-admin-dev" when unset
 *   ADMIN_PASSWORD_HASH  — optional SHA-256 hex digest (or "sha256:<hex>")
 *   ADMIN_SESSION_SECRET — optional HMAC signing key (falls back to password + salt)
 */

import crypto from 'node:crypto';

const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

export function getAdminUsername() {
  return (process.env.ADMIN_USERNAME || 'brook').trim();
}

function getSessionSecret() {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    `${process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD_HASH || 'brook1100'}:portfolio-session-key`
  );
}

function timingSafeEqualString(a, b) {
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyAdminCredentials(username, password) {
  if (typeof username !== 'string' || typeof password !== 'string') {
    return false;
  }

  const expectedUsername = getAdminUsername();
  if (!timingSafeEqualString(username.trim(), expectedUsername)) {
    return false;
  }

  const configuredHash = (process.env.ADMIN_PASSWORD_HASH || '').trim();
  if (configuredHash) {
    const cleanHash = configuredHash.startsWith('sha256:')
      ? configuredHash.slice('sha256:'.length)
      : configuredHash;
    const candidateDigest = crypto.createHash('sha256').update(password, 'utf8').digest('hex');
    return timingSafeEqualString(candidateDigest.toLowerCase(), cleanHash.toLowerCase());
  }

  const expectedPassword = process.env.ADMIN_PASSWORD || 'brook1100';
  return timingSafeEqualString(password, expectedPassword);
}

export function createAdminSessionToken(username) {
  const now = Date.now();
  const payload = {
    sub: username,
    iat: now,
    exp: now + SESSION_TTL_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sigB64 = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payloadB64)
    .digest('base64url');

  return {
    token: `${payloadB64}.${sigB64}`,
    expiresAt: new Date(payload.exp).toISOString(),
  };
}

export function verifyAdminSessionToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) {
    return null;
  }

  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payloadB64)
    .digest('base64url');

  if (!timingSafeEqualString(sigB64, expectedSig)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp <= Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.toLowerCase().startsWith('bearer ')) {
    return authHeader.slice(7).trim();
  }
  const legacyHeader = req.headers['x-admin-token'];
  if (typeof legacyHeader === 'string') {
    return legacyHeader.trim();
  }
  return '';
}

export function requireAdmin(req, res, next) {
  const token = extractToken(req);
  const session = verifyAdminSessionToken(token);

  if (!session) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: please sign in to the Admin Portal.',
    });
  }

  req.admin = { username: session.sub };
  return next();
}
