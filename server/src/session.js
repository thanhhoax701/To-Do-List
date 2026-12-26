'use strict';

const crypto = require('crypto');
const config = require('./config');

const revokedTokens = new Map();

function base64UrlEncode(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input), 'utf8');
  return buf.toString('base64url');
}

function base64UrlDecode(str) {
  return Buffer.from(String(str), 'base64url').toString('utf8');
}

function signPayload(encodedPayload) {
  return crypto
    .createHmac('sha256', config.sessionSecret)
    .update(encodedPayload)
    .digest('base64url');
}

function pruneRevokedTokens() {
  const now = Date.now();
  for (const [jti, exp] of revokedTokens.entries()) {
    if (exp <= now) revokedTokens.delete(jti);
  }
}

function createSessionToken(user) {
  const now = Date.now();
  const payload = {
    jti: crypto.randomBytes(16).toString('hex'),
    key: String(user.key),
    role: String(user.role || 'member'),
    name: String(user.name || ''),
    email: String(user.email || ''),
    uid: user.uid ? String(user.uid) : null,
    iat: now,
    exp: now + config.sessionTtlMs
  };
  const encoded = base64UrlEncode(JSON.stringify(payload));
  const sig = signPayload(encoded);
  return `${encoded}.${sig}`;
}

function verifySessionToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = signPayload(encoded);
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const payload = JSON.parse(base64UrlDecode(encoded));
    if (!payload || !payload.key || !payload.exp || payload.exp <= Date.now()) {
      return null;
    }
    if (payload.jti && revokedTokens.has(payload.jti)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function revokeSessionToken(token) {
  const payload = verifySessionToken(token);
  if (!payload || !payload.jti) return;
  pruneRevokedTokens();
  revokedTokens.set(payload.jti, payload.exp);
}

function isRequestSecure(req) {
  if (config.cookieSecure === 'true') return true;
  if (config.cookieSecure === 'false') return false;
  if (req.secure) return true;
  const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  return proto === 'https';
}

function setSessionCookie(req, res, token) {
  res.cookie(config.cookieName, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isRequestSecure(req),
    maxAge: config.sessionTtlMs,
    path: '/'
  });
}

function clearSessionCookie(req, res) {
  res.clearCookie(config.cookieName, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isRequestSecure(req),
    path: '/'
  });
}

function sanitizeUser(user, extra = {}) {
  if (!user) return null;
  return {
    key: String(user.key),
    name: String(user.name || ''),
    role: String(user.role || 'member'),
    email: String(user.email || ''),
    ...(extra.uid ? { uid: String(extra.uid) } : {})
  };
}

module.exports = {
  createSessionToken,
  verifySessionToken,
  revokeSessionToken,
  setSessionCookie,
  clearSessionCookie,
  sanitizeUser
};
