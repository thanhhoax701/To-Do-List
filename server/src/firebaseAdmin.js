'use strict';

const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const config = require('./config');

let initialized = false;
let initError = null;

function resolveServiceAccount() {
  if (config.firebaseServiceAccountJson) {
    const raw = config.firebaseServiceAccountJson;
    const jsonText = raw.trim().startsWith('{')
      ? raw
      : Buffer.from(raw, 'base64').toString('utf8');
    return JSON.parse(jsonText);
  }

  const candidates = [];
  if (config.firebaseServiceAccountPath) {
    candidates.push(
      path.isAbsolute(config.firebaseServiceAccountPath)
        ? config.firebaseServiceAccountPath
        : path.resolve(process.cwd(), config.firebaseServiceAccountPath)
    );
  }
  candidates.push(path.resolve(process.cwd(), 'serviceAccountKey.json'));

  for (const filePath of candidates) {
    if (filePath && fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }
  }
  return null;
}

function initFirebaseAdmin() {
  if (initialized || admin.apps.length > 0) {
    initialized = true;
    return true;
  }

  try {
    const serviceAccount = resolveServiceAccount();
    if (!serviceAccount) {
      initError = new Error(
        'Chưa cấu hình Firebase Service Account (FIREBASE_SERVICE_ACCOUNT_JSON hoặc FIREBASE_SERVICE_ACCOUNT_PATH).'
      );
      return false;
    }

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      databaseURL: config.firebaseDatabaseUrl,
      storageBucket: config.firebaseStorageBucket
    });
    initialized = true;
    initError = null;
    return true;
  } catch (error) {
    initError = error;
    return false;
  }
}

initFirebaseAdmin();

function ensureFirebaseReady() {
  if (initialized || initFirebaseAdmin()) return;
  const err = new Error(
    initError?.message || 'Firebase Admin chưa được khởi tạo trên server.'
  );
  err.statusCode = 503;
  err.code = 'FIREBASE_ADMIN_NOT_CONFIGURED';
  throw err;
}

function getDb() {
  ensureFirebaseReady();
  return admin.database();
}

function getBucket() {
  ensureFirebaseReady();
  return admin.storage().bucket();
}

function isFirebaseConfigured() {
  return initialized;
}

function getFirebaseInitError() {
  return initError ? initError.message : null;
}

function normalizeUsers(usersObj) {
  if (usersObj && typeof usersObj === 'object') {
    const keys = Object.keys(usersObj);
    if (keys.length === 1) {
      const inner = usersObj[keys[0]];
      if (
        inner &&
        typeof inner === 'object' &&
        Object.values(inner).every((u) => u && u.pin !== undefined)
      ) {
        return { users: inner, prefix: keys[0] };
      }
    }
  }
  return { users: usersObj || {}, prefix: '' };
}

module.exports = {
  admin,
  getDb,
  getBucket,
  isFirebaseConfigured,
  getFirebaseInitError,
  normalizeUsers
};
