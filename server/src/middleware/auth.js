'use strict';

const config = require('../config');
const { getDb, normalizeUsers } = require('../firebaseAdmin');
const { verifySessionToken, clearSessionCookie } = require('../session');

const validationCache = new Map();
const VALIDATION_TTL_MS = 15000;

function invalidateUserCache(userKey) {
  if (!userKey) {
    validationCache.clear();
    return;
  }
  validationCache.delete(String(userKey));
}

async function verifyActiveSession(session) {
  if (!session || !session.key) return null;
  const cacheKey = `${session.key}:${session.uid || ''}:${session.role}`;
  const cached = validationCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.valid ? session : null;
  }

  try {
    const db = getDb();
    const usersSnap = await db.ref('users').get();
    const { users } = normalizeUsers(usersSnap.exists() ? usersSnap.val() : {});
    const currentUser = users[session.key];
    if (!currentUser || (currentUser.role || 'member') !== session.role) {
      validationCache.set(cacheKey, { valid: false, expiresAt: Date.now() + VALIDATION_TTL_MS });
      return null;
    }

    if (session.role === 'superadmin') {
      if (!session.uid) return null;
      const accessSnap = await db.ref(`adminAccess/${session.uid}`).get();
      const access = accessSnap.exists() ? accessSnap.val() : null;
      if (
        access?.enabled !== true ||
        access.role !== 'superadmin' ||
        access.userId !== session.key
      ) {
        validationCache.set(cacheKey, { valid: false, expiresAt: Date.now() + VALIDATION_TTL_MS });
        return null;
      }
    }

    validationCache.set(cacheKey, { valid: true, expiresAt: Date.now() + VALIDATION_TTL_MS });
    return session;
  } catch (error) {
    if (error?.code === 'FIREBASE_ADMIN_NOT_CONFIGURED') throw error;
    return null;
  }
}

async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.[config.cookieName];
    const parsed = verifySessionToken(token);
    if (!parsed) {
      return res.status(401).json({
        code: 'UNAUTHENTICATED',
        error: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.'
      });
    }

    const active = await verifyActiveSession(parsed);
    if (!active) {
      clearSessionCookie(req, res);
      return res.status(401).json({
        code: 'SESSION_REVOKED',
        error: 'Tài khoản hoặc quyền truy cập đã thay đổi. Vui lòng đăng nhập lại.'
      });
    }

    req.session = active;
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = {
  requireAuth,
  verifyActiveSession,
  invalidateUserCache
};
