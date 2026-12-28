'use strict';

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

const envCandidates = [
  path.resolve(process.cwd(), '.env'),
  path.resolve(__dirname, '../../.env'),
  path.resolve(__dirname, '../.env')
];

for (const candidate of envCandidates) {
  if (fs.existsSync(candidate)) {
    dotenv.config({ path: candidate });
    break;
  }
}

function parseBoolEnv(value, fallback) {
  if (value === undefined || value === null || value === '') return fallback;
  const norm = String(value).trim().toLowerCase();
  if (['1', 'true', 'yes', 'on'].includes(norm)) return true;
  if (['0', 'false', 'no', 'off'].includes(norm)) return false;
  return fallback;
}

const rawSessionSecret = String(process.env.SESSION_SECRET || '').trim();
let sessionSecret = rawSessionSecret;
let usingEphemeralSecret = false;
if (!sessionSecret || sessionSecret.length < 32) {
  const serviceAccountJson = String(process.env.FIREBASE_SERVICE_ACCOUNT_JSON || '').trim();
  const serviceAccountPath = String(process.env.FIREBASE_SERVICE_ACCOUNT_PATH || '').trim();
  let stableSecretMaterial = serviceAccountJson;

  if (!stableSecretMaterial && serviceAccountPath) {
    const resolvedPath = path.isAbsolute(serviceAccountPath)
      ? serviceAccountPath
      : path.resolve(process.cwd(), serviceAccountPath);
    try {
      stableSecretMaterial = fs.readFileSync(resolvedPath, 'utf8');
    } catch {
      stableSecretMaterial = '';
    }
  }

  if (stableSecretMaterial) {
    sessionSecret = crypto.createHash('sha256').update(stableSecretMaterial).digest('hex');
  } else {
    sessionSecret = crypto.randomBytes(48).toString('hex');
    usingEphemeralSecret = true;
  }
}

const config = {
  nodeEnv: process.env.NODE_ENV || 'production',
  port: Number(process.env.PORT || 3000),
  host: process.env.HOST || '127.0.0.1',
  trustProxy: process.env.TRUST_PROXY !== undefined ? Number(process.env.TRUST_PROXY) || 1 : 1,
  sessionSecret,
  usingEphemeralSecret,
  sessionTtlMs: Number(process.env.SESSION_TTL_HOURS || 12) * 60 * 60 * 1000,
  cookieName: 'tdl_session',
  cookieSecure: process.env.COOKIE_SECURE || 'auto',
  firebaseDatabaseUrl:
    process.env.FIREBASE_DATABASE_URL || 'https://to-do-list-9fdd5-default-rtdb.firebaseio.com',
  firebaseStorageBucket:
    process.env.FIREBASE_STORAGE_BUCKET || 'to-do-list-9fdd5.firebasestorage.app',
  firebaseWebApiKey: String(process.env.FIREBASE_WEB_API_KEY || '').trim(),
  firebaseServiceAccountPath: String(process.env.FIREBASE_SERVICE_ACCOUNT_PATH || '').trim(),
  firebaseServiceAccountJson: String(process.env.FIREBASE_SERVICE_ACCOUNT_JSON || '').trim(),
  allowInsecureDevFallback: parseBoolEnv(process.env.ALLOW_DEV_FALLBACK, false),
  maxUploadMb: Number(process.env.MAX_UPLOAD_MB || 10)
};

module.exports = config;
