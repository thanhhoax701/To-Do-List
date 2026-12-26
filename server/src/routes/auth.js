'use strict';

const express = require('express');
const rateLimit = require('express-rate-limit');
const config = require('../config');
const { admin, getDb, normalizeUsers } = require('../firebaseAdmin');
const {
  createSessionToken,
  verifySessionToken,
  revokeSessionToken,
  setSessionCookie,
  clearSessionCookie,
  sanitizeUser
} = require('../session');
const { verifyActiveSession } = require('../middleware/auth');

const router = express.Router();

const pinLoginLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    code: 'TOO_MANY_ATTEMPTS',
    error: 'Thử sai PIN quá nhiều lần. Vui lòng đợi 5 phút rồi thử lại.'
  }
});

const superAdminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    code: 'TOO_MANY_ATTEMPTS',
    error: 'Thử đăng nhập quá nhiều lần. Vui lòng đợi 15 phút rồi thử lại.'
  }
});

function detectDeviceInfo(userAgentRaw) {
  const userAgent = String(userAgentRaw || '');
  if (!userAgent) return 'Không xác định thiết bị';

  const isIPad = /\biPad\b/i.test(userAgent);
  const isTablet =
    isIPad || /tablet/i.test(userAgent) || (/android/i.test(userAgent) && !/mobile/i.test(userAgent));
  const isMobile =
    !isTablet && /iphone|ipod|android.*mobile|windows phone|mobile/i.test(userAgent);

  let browser = 'Trình duyệt';
  if (/edg(e|a|ios)?\//i.test(userAgent)) browser = 'Microsoft Edge';
  else if (/opr\//i.test(userAgent)) browser = 'Opera';
  else if (/samsungbrowser\//i.test(userAgent)) browser = 'Samsung Internet';
  else if (/firefox|fxios/i.test(userAgent)) browser = 'Firefox';
  else if (/crios|chrome\//i.test(userAgent)) browser = 'Chrome';
  else if (/safari\//i.test(userAgent)) browser = 'Safari';

  let operatingSystem = 'Không rõ hệ điều hành';
  if (isIPad) operatingSystem = 'iPadOS';
  else if (/iphone|ipod/i.test(userAgent)) operatingSystem = 'iOS';
  else if (/android/i.test(userAgent)) operatingSystem = 'Android';
  else if (/windows/i.test(userAgent)) operatingSystem = 'Windows';
  else if (/cros/i.test(userAgent)) operatingSystem = 'ChromeOS';
  else if (/macintosh|mac os x/i.test(userAgent)) operatingSystem = 'macOS';
  else if (/linux/i.test(userAgent)) operatingSystem = 'Linux';

  const deviceType = isTablet ? 'Máy tính bảng' : isMobile ? 'Điện thoại' : 'Laptop/PC';
  return `${browser} · ${operatingSystem} · ${deviceType}`;
}

async function recordServerLoginLog(db, user, accessType, req) {
  try {
    await db.ref('loginLogs').push({
      userId: String(user.key || ''),
      userName: String(user.name || 'Tài khoản không tên'),
      role: String(user.role || 'member'),
      accessType: accessType === 'Quản trị' ? 'Quản trị' : 'Ứng dụng',
      deviceInfo: detectDeviceInfo(req.headers['user-agent']),
      timestamp: admin.database.ServerValue.TIMESTAMP
    });
  } catch (error) {
    console.error('Không thể ghi loginLogs trên server:', error?.message || error);
  }
}

router.post('/pin', pinLoginLimiter, async (req, res, next) => {
  try {
    const pin = String(req.body?.pin ?? '').trim();
    if (!pin || pin.length > 20) {
      return res.status(400).json({ code: 'INVALID_PIN', error: 'Mã PIN không hợp lệ.' });
    }

    const db = getDb();
    const usersSnap = await db.ref('users').get();
    if (!usersSnap.exists()) {
      return res.status(404).json({
        code: 'USER_NOT_FOUND',
        error: 'Không tìm thấy tài khoản. Vui lòng kiểm tra PIN.'
      });
    }

    const { users } = normalizeUsers(usersSnap.val());
    let matched = null;
    for (const key of Object.keys(users)) {
      const candidate = users[key];
      if (candidate && String(candidate.pin) === pin) {
        matched = { key, ...candidate };
        break;
      }
    }

    if (!matched) {
      return res.status(401).json({ code: 'INVALID_PIN', error: 'PIN không đúng.' });
    }

    if (matched.role === 'superadmin') {
      return res.status(403).json({
        code: 'SUPERADMIN_REQUIRES_PASSWORD',
        error: 'Quản trị viên cấp cao đăng nhập bằng Email/Password ở mục bên dưới.'
      });
    }

    await recordServerLoginLog(db, matched, 'Ứng dụng', req);
    const token = createSessionToken(matched);
    setSessionCookie(req, res, token);

    return res.json({ user: sanitizeUser(matched) });
  } catch (error) {
    next(error);
  }
});

router.post('/superadmin', superAdminLoginLimiter, async (req, res, next) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const accessType = req.body?.accessType === 'Quản trị' ? 'Quản trị' : 'Ứng dụng';

    if (!email || !password) {
      return res.status(400).json({
        code: 'ADMIN_AUTH_REQUIRED',
        error: 'Nhập email và mật khẩu Firebase của Quản trị viên cấp cao.'
      });
    }

    if (!config.firebaseWebApiKey) {
      return res.status(503).json({
        code: 'SERVER_MISCONFIGURED',
        error: 'Server chưa cấu hình FIREBASE_WEB_API_KEY để xác thực Super Admin.'
      });
    }

    const db = getDb();
    const authUrl = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(
      config.firebaseWebApiKey
    )}`;
    const authResp = await fetch(authUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true })
    });
    const authData = await authResp.json().catch(() => ({}));

    if (!authResp.ok || !authData?.localId) {
      const fbMsg = String(authData?.error?.message || '');
      if (/INVALID_LOGIN_CREDENTIALS|INVALID_PASSWORD|EMAIL_NOT_FOUND|INVALID_EMAIL/.test(fbMsg)) {
        return res.status(401).json({
          code: 'auth/invalid-credential',
          error: 'Email hoặc mật khẩu Firebase không đúng.'
        });
      }
      if (/USER_DISABLED/.test(fbMsg)) {
        return res.status(403).json({
          code: 'auth/user-disabled',
          error: 'Tài khoản Firebase đã bị vô hiệu hóa.'
        });
      }
      if (/TOO_MANY_ATTEMPTS_TRY_LATER/.test(fbMsg)) {
        return res.status(429).json({
          code: 'auth/too-many-requests',
          error: 'Thử đăng nhập sai quá nhiều lần. Vui lòng đợi một lát rồi thử lại.'
        });
      }
      return res.status(401).json({
        code: fbMsg || 'ADMIN_AUTH_FAILED',
        error: 'Không thể xác thực tài khoản Firebase.'
      });
    }

    const uid = String(authData.localId);
    const accessSnap = await db.ref(`adminAccess/${uid}`).get();
    const access = accessSnap.exists() ? accessSnap.val() : null;
    if (access?.enabled !== true || access.role !== 'superadmin' || !access.userId) {
      return res.status(403).json({
        code: 'ADMIN_ACCESS_DENIED',
        error: 'UID này chưa được cấp quyền Super Admin trong adminAccess.'
      });
    }

    const usersSnap = await db.ref('users').get();
    const { users } = normalizeUsers(usersSnap.exists() ? usersSnap.val() : {});
    const profile = users[access.userId];
    if (!profile || profile.role !== 'superadmin') {
      return res.status(403).json({
        code: 'ADMIN_ACCESS_DENIED',
        error: 'Hồ sơ người dùng không có quyền Super Admin.'
      });
    }

    const fullUser = { key: access.userId, ...profile, uid };
    await recordServerLoginLog(db, fullUser, accessType, req);
    const token = createSessionToken(fullUser);
    setSessionCookie(req, res, token);

    return res.json({ user: sanitizeUser(fullUser, { uid }) });
  } catch (error) {
    next(error);
  }
});

router.get('/session', async (req, res, next) => {
  try {
    const token = req.cookies?.[config.cookieName];
    const parsed = verifySessionToken(token);
    if (!parsed) {
      return res.json({ authenticated: false, user: null });
    }
    const active = await verifyActiveSession(parsed);
    if (!active) {
      clearSessionCookie(req, res);
      return res.json({ authenticated: false, user: null });
    }
    const db = getDb();
    const usersSnap = await db.ref('users').get();
    const { users } = normalizeUsers(usersSnap.exists() ? usersSnap.val() : {});
    const current = users[active.key];
    if (!current) {
      clearSessionCookie(req, res);
      return res.json({ authenticated: false, user: null });
    }
    return res.json({
      authenticated: true,
      user: sanitizeUser({ key: active.key, ...current }, { uid: active.uid })
    });
  } catch (error) {
    next(error);
  }
});

router.post('/logout', (req, res) => {
  const token = req.cookies?.[config.cookieName];
  if (token) revokeSessionToken(token);
  clearSessionCookie(req, res);
  res.json({ ok: true });
});

module.exports = router;
